import { NextRequest, NextResponse } from "next/server";
import { verifyGeminiApiKey } from "@/lib/gemini";

export async function GET() {
  return NextResponse.json({
    serverHasGeminiKey: Boolean(process.env.GEMINI_API_KEY?.trim()),
    model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const customKey =
      typeof body.apiKey === "string" && body.apiKey.trim()
        ? body.apiKey.trim()
        : undefined;
    const result = await verifyGeminiApiKey(customKey);
    return NextResponse.json(result, { status: result.ok ? 200 : 400 });
  } catch {
    return NextResponse.json(
      { ok: false, message: "Không thể kiểm tra kết nối Gemini lúc này." },
      { status: 500 }
    );
  }
}
