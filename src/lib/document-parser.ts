import mammoth from "mammoth";
import { extractText, getDocumentProxy } from "unpdf";

export interface ExtractedDocument {
  text: string;
  sourceType: "pdf" | "docx" | "txt";
  pageCount?: number;
  isScannedPdf?: boolean;
}

export async function extractTextFromFile(file: File): Promise<ExtractedDocument> {
  const name = file.name.toLowerCase();
  const arrayBuffer = await file.arrayBuffer();

  if (name.endsWith(".pdf")) {
    const pdf = await getDocumentProxy(new Uint8Array(arrayBuffer));
    const { totalPages, text } = await extractText(pdf, { mergePages: false });
    const pages = Array.isArray(text) ? text : [String(text ?? "")];

    // Chỉ tính những trang có chữ thực sự (loại bỏ trang chỉ có số trang hoặc khoảng trắng)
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
    };
  }

  if (name.endsWith(".docx")) {
    const buffer = Buffer.from(arrayBuffer);
    const result = await mammoth.extractRawText({ buffer });
    return {
      text: result.value.trim(),
      sourceType: "docx",
    };
  }

  // Fallback for .txt, .md, .csv
  const decoder = new TextDecoder("utf-8");
  return {
    text: decoder.decode(arrayBuffer).trim(),
    sourceType: "txt",
  };
}
