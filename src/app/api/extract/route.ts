import { NextRequest, NextResponse } from "next/server";
import {
  extractTextFromFile,
  splitTextIntoChapters,
} from "@/lib/document-parser";
import { extractTextFromMediaWithGemini } from "@/lib/gemini";
import { checkRateLimit } from "@/lib/rate-limit";
import { fetchYouTubeContent } from "@/lib/youtube";

export const maxDuration = 60;

const IMAGE_OR_AUDIO_EXT = /\.(png|jpe?g|webp|mp3|wav|m4a|webm)$/i;
const ALLOWED_EXT =
  /\.(pdf|docx|pptx|txt|md|csv|png|jpe?g|webp|mp3|wav|m4a|webm)$/i;

function getClientIp(req: NextRequest): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "local"
  );
}

function guessMimeType(file: File): string {
  if (file.type) return file.type;
  const n = file.name.toLowerCase();
  if (n.endsWith(".png")) return "image/png";
  if (n.endsWith(".jpg") || n.endsWith(".jpeg")) return "image/jpeg";
  if (n.endsWith(".webp")) return "image/webp";
  if (n.endsWith(".mp3")) return "audio/mp3";
  if (n.endsWith(".wav")) return "audio/wav";
  if (n.endsWith(".m4a")) return "audio/mp4";
  if (n.endsWith(".webm")) return "audio/webm";
  return "application/octet-stream";
}

export async function POST(req: NextRequest) {
  try {
    const customApiKey =
      req.headers.get("x-gemini-api-key")?.trim() || undefined;

    if (!customApiKey) {
      const ip = getClientIp(req);
      const rl = checkRateLimit({
        key: `extract:${ip}`,
        limit: 25,
        windowMs: 10 * 60 * 1000,
      });
      if (!rl.allowed) {
        return NextResponse.json(
          {
            error: `Hệ thống đang xử lý nhiều yêu cầu trích xuất. Vui lòng thử lại sau ${rl.retryAfterSec} giây.`,
          },
          { status: 429 }
        );
      }
    }

    const formData = await req.formData();
    const file = formData.get("file");
    const youtubeUrl = formData.get("youtubeUrl");

    if (file && file instanceof File && file.size > 0) {
      if (!ALLOWED_EXT.test(file.name)) {
        return NextResponse.json(
          {
            error: `Định dạng tệp "${file.name}" chưa được hỗ trợ. Vui lòng chọn PDF, Word (.docx), PowerPoint (.pptx), TXT hoặc Hình ảnh.`,
          },
          { status: 400 }
        );
      }

      if (file.size > 15 * 1024 * 1024) {
        return NextResponse.json(
          {
            error: `Tệp "${file.name}" vượt quá dung lượng tối đa 15MB. Vui lòng chọn tệp nhỏ hơn.`,
          },
          { status: 400 }
        );
      }

      if (IMAGE_OR_AUDIO_EXT.test(file.name)) {
        const buf = Buffer.from(await file.arrayBuffer());
        const text = await extractTextFromMediaWithGemini({
          base64Data: buf.toString("base64"),
          mimeType: guessMimeType(file),
          fileName: file.name,
          customApiKey,
        });
        return NextResponse.json({
          fileName: file.name,
          sourceType: "txt",
          text,
          chapters: splitTextIntoChapters(text),
        });
      }

      const extracted = await extractTextFromFile(file);
      if (extracted.isScannedPdf || extracted.text.trim().length < 25) {
        if (file.name.toLowerCase().endsWith(".pdf")) {
          const buf = Buffer.from(await file.arrayBuffer());
          const ocrText = await extractTextFromMediaWithGemini({
            base64Data: buf.toString("base64"),
            mimeType: "application/pdf",
            fileName: file.name,
            customApiKey,
          });
          return NextResponse.json({
            fileName: file.name,
            sourceType: "pdf",
            text: ocrText,
            chapters: splitTextIntoChapters(ocrText),
          });
        }
      }

      if (extracted.text.trim().length < 20) {
        return NextResponse.json(
          {
            error: `Không trích xuất được văn bản từ "${file.name}". Nếu tệp chỉ chứa hình ảnh, hãy xuất ra ảnh hoặc PDF rồi tải lại.`,
          },
          { status: 400 }
        );
      }

      return NextResponse.json({
        fileName: file.name,
        sourceType: extracted.sourceType,
        text: extracted.text,
        chapters: extracted.chapters || splitTextIntoChapters(extracted.text),
      });
    }

    if (typeof youtubeUrl === "string" && youtubeUrl.trim().length > 0) {
      const yt = await fetchYouTubeContent(youtubeUrl.trim());
      return NextResponse.json({
        fileName: `YouTube: ${yt.title}`,
        sourceType: "txt",
        text: yt.transcriptText,
        chapters: splitTextIntoChapters(yt.transcriptText),
      });
    }

    return NextResponse.json(
      { error: "Không tìm thấy tệp hoặc đường dẫn YouTube hợp lệ." },
      { status: 400 }
    );
  } catch (error) {
    console.error("[/api/extract Error]", error);
    const msg =
      error instanceof Error
        ? error.message
        : "Không thể trích xuất nội dung từ tệp này.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
