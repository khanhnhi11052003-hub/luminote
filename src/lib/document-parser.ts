import mammoth from "mammoth";
import { extractText, getDocumentProxy } from "unpdf";

export interface ExtractedDocument {
  text: string;
  sourceType: "pdf" | "docx" | "txt";
  pageCount?: number;
}

export async function extractTextFromFile(file: File): Promise<ExtractedDocument> {
  const name = file.name.toLowerCase();
  const arrayBuffer = await file.arrayBuffer();

  if (name.endsWith(".pdf")) {
    const pdf = await getDocumentProxy(new Uint8Array(arrayBuffer));
    const { totalPages, text } = await extractText(pdf, { mergePages: false });
    const pages = Array.isArray(text) ? text : [String(text ?? "")];
    const formatted = pages
      .map((pageText, index) => `[Trang ${index + 1}]\n${pageText.trim()}`)
      .filter((p) => p.length > 10)
      .join("\n\n");

    return {
      text: formatted.trim(),
      sourceType: "pdf",
      pageCount: totalPages,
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
