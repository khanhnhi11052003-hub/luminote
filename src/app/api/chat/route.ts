import { NextRequest, NextResponse } from "next/server";
import { generateSocraticReply } from "@/lib/gemini";
import { checkRateLimit } from "@/lib/rate-limit";
import { ChatMessage } from "@/types/luminote";

function getClientIp(req: NextRequest): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "local"
  );
}

export async function POST(req: NextRequest) {
  try {
    const customApiKey =
      req.headers.get("x-gemini-api-key")?.trim() || undefined;

    if (!customApiKey) {
      const ip = getClientIp(req);
      const rl = checkRateLimit({
        key: `chat:${ip}`,
        limit: 30,
        windowMs: 5 * 60 * 1000,
      });
      if (!rl.allowed) {
        return NextResponse.json(
          {
            error: `Lumi AI Tutor đang phục vụ nhiều yêu cầu. Vui lòng thử lại sau ${rl.retryAfterSec} giây.`,
          },
          { status: 429 }
        );
      }
    }

    const body = await req.json();
    const notebookTitle = String(body.notebookTitle || "Tài liệu học tập");
    const sourceName = body.sourceName ? String(body.sourceName) : undefined;
    const rawText = String(body.rawText || "");
    const history = (
      Array.isArray(body.history) ? body.history : []
    ) as ChatMessage[];
    const userMessage = String(body.userMessage || "")
      .trim()
      .slice(0, 2500);

    if (!userMessage) {
      return NextResponse.json({ error: "Tin nhắn trống." }, { status: 400 });
    }

    const result = await generateSocraticReply({
      notebookTitle,
      sourceName,
      rawText,
      history,
      userMessage,
      customApiKey,
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("[/api/chat Error]", error);
    const msg =
      error instanceof Error
        ? error.message
        : "Không thể kết nối tới Lumi AI Tutor. Vui lòng thử lại.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
