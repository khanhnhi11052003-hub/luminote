import { NextRequest, NextResponse } from "next/server";
import {
  extractTextFromFile,
  splitTextIntoChapters,
} from "@/lib/document-parser";
import {
  extractTextFromMediaWithGemini,
  generateStudyBundle,
} from "@/lib/gemini";
import { checkRateLimit } from "@/lib/rate-limit";
import { extractYouTubeVideoId, fetchYouTubeContent } from "@/lib/youtube";
import { ExtractedChapter, StudyMaterialKind } from "@/types/luminote";

export const maxDuration = 60;

function getClientIp(req: NextRequest): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "local"
  );
}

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
    const contentType = req.headers.get("content-type") || "";
    const customApiKey =
      req.headers.get("x-gemini-api-key")?.trim() || undefined;

    if (!customApiKey) {
      const ip = getClientIp(req);
      const rl = checkRateLimit({
        key: `ingest:${ip}`,
        limit: 15,
        windowMs: 10 * 60 * 1000,
      });
      if (!rl.allowed) {
        return NextResponse.json(
          {
            error: `Máy chủ đang xử lý nhiều yêu cầu cùng lúc. Vui lòng thử lại sau ${rl.retryAfterSec} giây hoặc nhập Gemini API Key cá nhân ở nút 'Cấu hình AI'.`,
          },
          { status: 429 }
        );
      }
    }

    let rawText = "";
    let sourceName = "Tai_lieu_hoc_tap.txt";
    let sourceType: "pdf" | "docx" | "pptx" | "txt" | "paste" = "paste";
    let enrichmentEnabled = true;
    let selectedOutputs: StudyMaterialKind[] | undefined;
    let chapters: ExtractedChapter[] | undefined;

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const file = formData.get("file");
      const pastedText = formData.get("text");
      const youtubeUrl = formData.get("youtubeUrl");
      const titleInput = formData.get("title");
      const enrichFlag = formData.get("enrichmentEnabled");

      enrichmentEnabled = enrichFlag !== "false";

      if (file && file instanceof File && file.size > 0) {
        if (file.size > 15 * 1024 * 1024) {
          return NextResponse.json(
            { error: "Tệp vượt quá giới hạn 15MB." },
            { status: 400 }
          );
        }

        if (IMAGE_OR_AUDIO_EXT.test(file.name)) {
          const buf = Buffer.from(await file.arrayBuffer());
          rawText = await extractTextFromMediaWithGemini({
            base64Data: buf.toString("base64"),
            mimeType: guessMimeType(file),
            fileName: file.name,
            customApiKey,
          });
          sourceName = file.name;
          sourceType = "txt";
        } else {
          const extracted = await extractTextFromFile(file);
          if (extracted.isScannedPdf || extracted.text.trim().length < 25) {
            if (file.name.toLowerCase().endsWith(".pdf")) {
              const buf = Buffer.from(await file.arrayBuffer());
              rawText = await extractTextFromMediaWithGemini({
                base64Data: buf.toString("base64"),
                mimeType: "application/pdf",
                fileName: file.name,
                customApiKey,
              });
              sourceName = file.name;
              sourceType = "pdf";
            } else {
              rawText = extracted.text;
              sourceName = file.name;
              sourceType = extracted.sourceType;
            }
          } else {
            rawText = extracted.text;
            sourceName = file.name;
            sourceType = extracted.sourceType;
            chapters = extracted.chapters;
          }
        }
      } else if (
        typeof youtubeUrl === "string" &&
        youtubeUrl.trim().length > 0
      ) {
        const yt = await fetchYouTubeContent(youtubeUrl.trim());
        rawText = yt.transcriptText;
        sourceName = `YouTube: ${yt.title}`;
        sourceType = "txt";
      } else if (
        typeof pastedText === "string" &&
        pastedText.trim().length > 0
      ) {
        const trimmed = pastedText.trim();
        if (
          /^https?:\/\/(www\.)?(youtube\.com|youtu\.be)\//i.test(trimmed) &&
          extractYouTubeVideoId(trimmed)
        ) {
          const yt = await fetchYouTubeContent(trimmed);
          rawText = yt.transcriptText;
          sourceName = `YouTube: ${yt.title}`;
          sourceType = "txt";
        } else {
          rawText = trimmed;
          sourceName =
            typeof titleInput === "string" && titleInput.trim()
              ? titleInput.trim()
              : "Văn bản học tập";
          sourceType = "paste";
        }
      } else {
        return NextResponse.json(
          {
            error:
              "Vui lòng chọn tệp (.pdf, .docx, .pptx, .txt, ảnh), dán link YouTube hoặc dán nội dung tài liệu.",
          },
          { status: 400 }
        );
      }
    } else {
      const body = await req.json();
      rawText = String(body.text || "").trim();
      sourceName = String(body.title || "Tài liệu học tập").trim();
      enrichmentEnabled = body.enrichmentEnabled !== false;
      sourceType = body.sourceType || "paste";
      if (Array.isArray(body.selectedOutputs)) {
        selectedOutputs = body.selectedOutputs as StudyMaterialKind[];
      }
      if (Array.isArray(body.chapters)) {
        chapters = body.chapters as ExtractedChapter[];
      }
    }

    if (rawText.length < 30) {
      return NextResponse.json(
        {
          error:
            "Nội dung trích xuất quá ngắn (dưới 30 ký tự). Vui lòng kiểm tra lại tệp nguồn và bấm Thử lại.",
        },
        { status: 400 }
      );
    }

    const notebook = await generateStudyBundle({
      rawText,
      sourceName,
      sourceType,
      enrichmentEnabled,
      selectedOutputs,
      chapters: chapters || splitTextIntoChapters(rawText),
      customApiKey,
    });

    return NextResponse.json({ notebook });
  } catch (error) {
    console.error("[/api/ingest Error]", error);
    const msg =
      error instanceof Error
        ? error.message
        : "Không thể xử lý tài liệu. Vui lòng thử lại.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
