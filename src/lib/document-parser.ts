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

function parsePptxSlideXml(xmlBuf: Buffer): string[] {
  const xml = xmlBuf.toString("utf8");
  return xml
    .split(/<\/a:p>/gi)
    .map((p) => {
      const runs = Array.from(p.matchAll(/<a:t[^>]*>([\s\S]*?)<\/a:t>/gi)).map(
        (m) =>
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
}

/**
 * Giải nén trực tiếp các tệp ppt/slides/slide*.xml từ file .pptx (định dạng ZIP chuẩn)
 * bằng Node.js built-in zlib. Đọc qua Central Directory (0x06054b50 -> 0x02014b50)
 * để xử lý chuẩn cả các file .pptx có ZIP Data Descriptor (bit 3, compressedSize=0 ở Local Header).
 */
function extractTextFromPptxBuffer(buffer: Buffer): {
  text: string;
  slideCount: number;
} {
  const slides: { index: number; text: string }[] = [];

  // Tìm End of Central Directory (EOCD: 0x06054b50) từ cuối file
  let eocdOffset = -1;
  const minOffset = Math.max(0, buffer.length - 65557);
  for (let i = buffer.length - 22; i >= minOffset; i--) {
    if (buffer.readUInt32LE(i) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }

  if (eocdOffset !== -1) {
    const cdSize = buffer.readUInt32LE(eocdOffset + 12);
    const cdOffset = buffer.readUInt32LE(eocdOffset + 16);
    let ptr = cdOffset;
    const cdEnd = Math.min(buffer.length, cdOffset + cdSize);

    while (ptr + 46 <= cdEnd) {
      if (buffer.readUInt32LE(ptr) !== 0x02014b50) break;

      const compression = buffer.readUInt16LE(ptr + 10);
      const compressedSize = buffer.readUInt32LE(ptr + 20);
      const nameLen = buffer.readUInt16LE(ptr + 28);
      const extraLen = buffer.readUInt16LE(ptr + 30);
      const commentLen = buffer.readUInt16LE(ptr + 32);
      const localHeaderOffset = buffer.readUInt32LE(ptr + 42);

      const fileName = buffer.toString("utf8", ptr + 46, ptr + 46 + nameLen);
      ptr += 46 + nameLen + extraLen + commentLen;

      const slideMatch = fileName.match(/^ppt\/slides\/slide(\d+)\.xml$/i);
      if (!slideMatch || compressedSize === 0) continue;
      if (localHeaderOffset + 30 > buffer.length) continue;
      if (buffer.readUInt32LE(localHeaderOffset) !== 0x04034b50) continue;

      const lfhNameLen = buffer.readUInt16LE(localHeaderOffset + 26);
      const lfhExtraLen = buffer.readUInt16LE(localHeaderOffset + 28);
      const dataStart = localHeaderOffset + 30 + lfhNameLen + lfhExtraLen;
      const dataEnd = dataStart + compressedSize;
      if (dataEnd > buffer.length) continue;

      try {
        const rawSlice = buffer.subarray(dataStart, dataEnd);
        const xmlBuf =
          compression === 0
            ? rawSlice
            : compression === 8
              ? zlib.inflateRawSync(rawSlice)
              : null;

        if (xmlBuf) {
          const paragraphs = parsePptxSlideXml(xmlBuf);
          if (paragraphs.length > 0) {
            slides.push({
              index: Number(slideMatch[1]),
              text: paragraphs.join("\n"),
            });
          }
        }
      } catch {
        // Bỏ qua slide lỗi nén lẻ
      }
    }
  } else {
    // Fallback duyệt Local File Header nếu không tìm thấy EOCD
    let offset = 0;
    while (offset + 30 <= buffer.length) {
      const sig = buffer.readUInt32LE(offset);
      if (sig !== 0x04034b50) break;

      const compression = buffer.readUInt16LE(offset + 8);
      const compressedSize = buffer.readUInt32LE(offset + 18);
      const nameLen = buffer.readUInt16LE(offset + 26);
      const extraLen = buffer.readUInt16LE(offset + 28);

      const nameStart = offset + 30;
      const fileName = buffer.toString("utf8", nameStart, nameStart + nameLen);
      const dataStart = nameStart + nameLen + extraLen;
      const dataEnd = dataStart + compressedSize;

      if (dataEnd > buffer.length || compressedSize === 0) break;

      const slideMatch = fileName.match(/^ppt\/slides\/slide(\d+)\.xml$/i);
      if (slideMatch) {
        try {
          const rawSlice = buffer.subarray(dataStart, dataEnd);
          const xmlBuf =
            compression === 0
              ? rawSlice
              : compression === 8
                ? zlib.inflateRawSync(rawSlice)
                : null;

          if (xmlBuf) {
            const paragraphs = parsePptxSlideXml(xmlBuf);
            if (paragraphs.length > 0) {
              slides.push({
                index: Number(slideMatch[1]),
                text: paragraphs.join("\n"),
              });
            }
          }
        } catch {
          // Bỏ qua slide lỗi nén lẻ
        }
      }

      offset = dataEnd;
    }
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
