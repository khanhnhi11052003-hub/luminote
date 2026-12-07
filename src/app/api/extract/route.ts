import { NextRequest, NextResponse } from "next/server";
import { extractTextFromFile } from "@/lib/document-parser";
import { extractTextFromMediaWithGemini } from "@/lib/gemini";
import { fetchYouTubeContent } from "@/lib/youtube";

export const maxDuration = 60;

const IMAGE_OR_AUDIO_EXT = /\.(png|jpe?g|webp|mp3|wav|m4a|webm)$/i;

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
    const customApiKey = req.headers.get("x-gemini-api-key")?.trim() || undefined;
    const formData = await req.formData();
    const file = formData.get("file");
    const youtubeUrl = formData.get("youtubeUrl");

    if (file && file instanceof File && file.size > 0) {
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
        });
      }

      const extracted = await extractTextFromFile(file);
      if (extracted.isScannedPdf || extracted.text.trim().length < 25) {
        if (file.name.toLowerCase().endsWith(".pdf")) {
          if (file.size > 15 * 1024 * 1024) {
            return NextResponse.json(
              {
                error: `File "${file.name}" là PDF dạng ảnh scan và nặng hơn 15MB. Vui lòng nén nhỏ PDF hoặc chụp ảnh từng trang tải lên nhé!`,
              },
              { status: 400 }
            );
          }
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
          });
        }
      }

      return NextResponse.json({
        fileName: file.name,
        sourceType: extracted.sourceType,
        text: extracted.text,
      });
    }

    if (typeof youtubeUrl === "string" && youtubeUrl.trim().length > 0) {
      const yt = await fetchYouTubeContent(youtubeUrl.trim());
      return NextResponse.json({
        fileName: `YouTube: ${yt.title}`,
        sourceType: "txt",
        text: yt.transcriptText,
      });
    }

    return NextResponse.json(
      { error: "Không tìm thấy file hoặc đường dẫn YouTube hợp lệ." },
      { status: 400 }
    );
  } catch (error) {
    console.error("[/api/extract Error]", error);
    const msg =
      error instanceof Error
        ? error.message
        : "Không thể trích xuất nội dung từ file này.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
