import zlib from "node:zlib";
import mammoth from "mammoth";
import { extractText, getDocumentProxy } from "unpdf";
import { ExtractedChapter } from "@/types/luminote";

export interface ExtractedDocument {
  text: string;
  sourceType: "pdf" | "docx" | "pptx" | "txt";
  pageCount?: number;
  isScannedPdf?: boolean;
  chapters?: ExtractedChapter[];
}

/**
 * Giải nén trực tiếp các tệp ppt/slides/slide*.xml từ file .pptx (định dạng ZIP chuẩn)
 * bằng Node.js built-in zlib mà không cần thư viện native bên ngoài.
 */
function extractTextFromPptxBuffer(buffer: Buffer): {
  text: string;
  slideCount: number;
} {
  const slides: { index: number; text: string }[] = [];
  let offset = 0;

  while (offset + 30 <= buffer.length) {
    const sig = buffer.readUInt32LE(offset);
    if (sig !== 0x04034b50) {
      // Không còn Local File Header (đã tới Central Directory)
      break;
    }

    const compression = buffer.readUInt16LE(offset + 8);
    const compressedSize = buffer.readUInt32LE(offset + 18);
    const nameLen = buffer.readUInt16LE(offset + 26);
    const extraLen = buffer.readUInt16LE(offset + 28);

    const nameStart = offset + 30;
    const fileName = buffer.toString("utf8", nameStart, nameStart + nameLen);
    const dataStart = nameStart + nameLen + extraLen;
    const dataEnd = dataStart + compressedSize;

    if (dataEnd > buffer.length) break;

    const slideMatch = fileName.match(/^ppt\/slides\/slide(\d+)\.xml$/i);
    if (slideMatch && compressedSize > 0) {
      try {
        const rawSlice = buffer.subarray(dataStart, dataEnd);
        const xmlBuf =
          compression === 0
            ? rawSlice
            : compression === 8
              ? zlib.inflateRawSync(rawSlice)
              : null;

        if (xmlBuf) {
          const xml = xmlBuf.toString("utf8");
          const paragraphs = xml
            .split(/<\/a:p>/gi)
            .map((p) => {
              const runs = Array.from(
                p.matchAll(/<a:t[^>]*>([\s\S]*?)<\/a:t>/gi)
              ).map((m) =>
                m[1]
                  .replace(/&amp;/g, "&")
                  .replace(/&lt;/g, "<")
                  .replace(/&gt;/g, ">")
                  .replace(/&quot;/g, '"')
                  .replace(/&#39;/g, "'")
              );
              return runs.join("").replace(/\s+/g, " ").trim();
            })
            .filter((line) => line.length > 0);

          if (paragraphs.length > 0) {
            slides.push({
              index: Number(slideMatch[1]),
              text: paragraphs.join("\n"),
            });
          }
        }
      } catch {
        // Bỏ qua slide lỗi nén lẻ nếu data descriptor đặc biệt
      }
    }

    offset = dataEnd;
  }

  slides.sort((a, b) => a.index - b.index);
  const formatted = slides
    .map((s) => `[Slide ${s.index}]\n${s.text}`)
    .join("\n\n");

  return {
    text: formatted.trim(),
    slideCount: slides.length,
  };
}

/**
 * Tự động chia văn bản trích xuất thành danh sách Chương / Mục / Phần
 * để người dùng xem cấu trúc ở Bước 5 của quy trình Upload 8 bước.
 */
export function splitTextIntoChapters(rawText: string): ExtractedChapter[] {
  const clean = rawText.trim();
  if (!clean) return [];

  // Ưu tiên tách theo tiêu đề Chương / Phần / Bài / Mục lớn hoặc mốc [Trang]/[Slide]
  const headingRegex =
    /\n(?=(?:CHƯƠNG|Chương|PHẦN|Phần|BÀI|Bài|MỤC|Mục)\s+\d+|===\s*\[Nguồn|\[\s*(?:Slide|Trang)\s+\d+\s*\])/g;
  const rawBlocks = clean
    .split(headingRegex)
    .map((b) => b.trim())
    .filter((b) => b.length > 20);

  if (rawBlocks.length >= 2 && rawBlocks.length <= 12) {
    return rawBlocks.map((block, idx) => {
      const firstLine = block.split(/\n/)[0].trim().slice(0, 72);
      return {
        id: `ch_${idx + 1}`,
        title: firstLine || `Phần ${idx + 1}`,
        preview: block.replace(/\s+/g, " ").slice(0, 180),
        charCount: block.length,
      };
    });
  }

  // Gom nhóm hợp lý thành 3–6 phần theo độ dài nếu tài liệu có rất nhiều trang
  const targetGroups = Math.min(6, Math.max(1, Math.ceil(clean.length / 2500)));
  const step = Math.ceil(clean.length / targetGroups);
  const chapters: ExtractedChapter[] = [];

  for (let i = 0; i < targetGroups; i++) {
    const slice = clean.slice(i * step, (i + 1) * step).trim();
    if (!slice) continue;
    const tagMatch = slice.match(/^\[([^\]]+)\]/);
    const firstSentence = slice
      .replace(/^\[[^\]]+\]\s*/, "")
      .split(/[.!?\n]/)[0]
      ?.trim()
      .slice(0, 60);

    chapters.push({
      id: `ch_${i + 1}`,
      title: tagMatch
        ? `${tagMatch[1]} — ${firstSentence || `Nội dung phần ${i + 1}`}`
        : `Mục ${i + 1}: ${firstSentence || "Nội dung trọng tâm"}`,
      preview: slice.replace(/\s+/g, " ").slice(0, 180),
      charCount: slice.length,
    });
  }

  return chapters;
}

export async function extractTextFromFile(file: File): Promise<ExtractedDocument> {
  const name = file.name.toLowerCase();
  const arrayBuffer = await file.arrayBuffer();

  if (name.endsWith(".pdf")) {
    const pdf = await getDocumentProxy(new Uint8Array(arrayBuffer));
    const { totalPages, text } = await extractText(pdf, { mergePages: false });
    const pages = Array.isArray(text) ? text : [String(text ?? "")];

    const meaningfulPages = pages
      .map((pageText, index) => ({
        index: index + 1,
        clean: pageText.replace(/\s+/g, " ").trim(),
      }))
      .filter((p) => p.clean.length >= 15);

    const totalMeaningfulChars = meaningfulPages.reduce(
      (sum, p) => sum + p.clean.length,
      0
    );

    if (totalMeaningfulChars < 40) {
      return {
        text: "",
        sourceType: "pdf",
        pageCount: totalPages,
        isScannedPdf: true,
        chapters: [],
      };
    }

    const formatted = meaningfulPages
      .map((p) => `[Trang ${p.index}]\n${p.clean}`)
      .join("\n\n");

    return {
      text: formatted.trim(),
      sourceType: "pdf",
      pageCount: totalPages,
      isScannedPdf: false,
      chapters: splitTextIntoChapters(formatted),
    };
  }

  if (name.endsWith(".pptx")) {
    const buffer = Buffer.from(arrayBuffer);
    const { text, slideCount } = extractTextFromPptxBuffer(buffer);
    return {
      text,
      sourceType: "pptx",
      pageCount: slideCount,
      chapters: splitTextIntoChapters(text),
    };
  }

  if (name.endsWith(".docx")) {
    const buffer = Buffer.from(arrayBuffer);
    const result = await mammoth.extractRawText({ buffer });
    const clean = result.value.trim();
    return {
      text: clean,
      sourceType: "docx",
      chapters: splitTextIntoChapters(clean),
    };
  }

  const decoder = new TextDecoder("utf-8");
  const clean = decoder.decode(arrayBuffer).trim();
  return {
    text: clean,
    sourceType: "txt",
    chapters: splitTextIntoChapters(clean),
  };
}
