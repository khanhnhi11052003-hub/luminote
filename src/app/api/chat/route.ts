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
    const customApiKey = req.headers.get("x-gemini-api-key")?.trim() || undefined;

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
            reply: `Lumi đang trò chuyện cùng rất nhiều bạn học khác. Bạn đợi khoảng ${rl.retryAfterSec} giây rồi gửi lại, hoặc gắn Gemini API Key cá nhân ở góc trên phải nhé!`,
            aiMode: "demo",
          },
          { status: 429 }
        );
      }
    }

    const body = await req.json();
    const notebookTitle = String(body.notebookTitle || "Tài liệu học tập");
    const rawText = String(body.rawText || "");
    const history = (Array.isArray(body.history) ? body.history : []) as ChatMessage[];
    const userMessage = String(body.userMessage || "").trim().slice(0, 2000);

    if (!userMessage) {
      return NextResponse.json({ error: "Tin nhắn trống." }, { status: 400 });
    }

    const result = await generateSocraticReply({
      notebookTitle,
      rawText,
      history,
      userMessage,
      customApiKey,
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("[/api/chat Error]", error);
    return NextResponse.json(
      { error: "Trợ lý Lumi đang bận một chút, bạn thử lại nhé!" },
      { status: 500 }
    );
  }
}
