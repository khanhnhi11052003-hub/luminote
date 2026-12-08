import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { checkRateLimit } from "@/lib/rate-limit";

export const maxDuration = 60;

interface PodcastTurn {
  speaker: "Khánh Nhi" | "Hoàng Nam";
  text: string;
}

function pcmToWavBuffer(pcmData: Buffer, sampleRate = 24000, channels = 1, bitsPerSample = 16): Buffer {
  const byteRate = (sampleRate * channels * bitsPerSample) / 8;
  const blockAlign = (channels * bitsPerSample) / 8;
  const header = Buffer.alloc(44);

  header.write("RIFF", 0);
  header.writeUInt32LE(36 + pcmData.length, 4);
  header.write("WAVE", 8);
  header.write("fmt ", 12);
  header.writeUInt32LE(16, 16); // Subchunk1Size (PCM)
  header.writeUInt16LE(1, 20); // AudioFormat (1 = PCM)
  header.writeUInt16LE(channels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write("data", 36);
  header.writeUInt32LE(pcmData.length, 40);

  return Buffer.concat([header, pcmData]);
}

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
    const serverKey = (process.env.GEMINI_API_KEY || "").trim();
    const apiKey =
      customApiKey && !customApiKey.startsWith("AQ.Ab8RN6Kl")
        ? customApiKey
        : serverKey || customApiKey || "";

    if (!apiKey) {
      return NextResponse.json(
        {
          error:
            "Cần có Google Gemini API Key để tạo Podcast 2 MC giọng tự nhiên. Hãy nhập key ở nút 'Gemini AI' góc trên phải.",
        },
        { status: 400 }
      );
    }

    if (!customApiKey) {
      const ip = getClientIp(req);
      const rl = checkRateLimit({
        key: `podcast:${ip}`,
        limit: 8,
        windowMs: 10 * 60 * 1000,
      });
      if (!rl.allowed) {
        return NextResponse.json(
          {
            error: `Bạn vừa tạo khá nhiều tập Podcast. Vui lòng đợi ${rl.retryAfterSec} giây rồi thử lại nhé!`,
          },
          { status: 429 }
        );
      }
    }

    const body = await req.json();
    const title = String(body.title || "Bài học LumiNote");
    const summary = String(body.summary || "");
    const sections = Array.isArray(body.sections) ? body.sections : [];

    const ai = new GoogleGenAI({ apiKey });

    // Bước 1: Tạo kịch bản đối thoại 2 MC tiếng Việt tự nhiên, gần gũi (không khô khan kiểu sách giáo khoa)
    const sourceBrief = [
      `Chủ đề: ${title}`,
      `Tóm tắt: ${summary}`,
      ...sections.slice(0, 5).map(
        (s: { heading?: string; content?: string }, i: number) =>
          `${i + 1}. ${s.heading || ""}: ${s.content || ""}`
      ),
    ].join("\n");

    let script: PodcastTurn[] = [];
    const scriptModels = ["gemini-3.5-flash", "gemini-3.5-flash-lite", "gemini-flash-latest"];

    for (const m of scriptModels) {
      try {
        const scriptRes = await ai.models.generateContent({
          model: m,
          contents: `Hãy viết một kịch bản Podcast súc tích (4 đến 5 lượt thoại, tổng khoảng 90–120 từ để tạo âm thanh nhanh dưới 40 giây) giữa 2 MC trẻ Việt Nam là "Khánh Nhi" (nữ, năng động) và "Hoàng Nam" (nam, ấm áp, giải thích dễ hiểu bằng ví dụ đời thường).
Quy tắc:
- Văn phong nói tự nhiên như hai người bạn đang trò chuyện (dùng từ nối tự nhiên như "À đúng rồi", "Nghe hay ghê", "Nói dễ hiểu hơn đi"), TUYỆT ĐỐI không đọc văn viết khô khan.
- Không dùng ký tự đặc biệt như *, #, [], emoji trong lời thoại để giọng đọc mượt mà nhất.
- Trả về DUY NHẤT JSON dạng mảng: [{"speaker": "Khánh Nhi", "text": "..."}, {"speaker": "Hoàng Nam", "text": "..."}]

NỘI DUNG BÀI HỌC:
${sourceBrief}`,
          config: { responseMimeType: "application/json", temperature: 0.7 },
        });
        const raw = (scriptRes.text || "").trim();
        const parsed = JSON.parse(raw) as PodcastTurn[];
        if (Array.isArray(parsed) && parsed.length >= 2) {
          script = parsed.slice(0, 8).map((t, idx) => ({
            speaker:
              t.speaker === "Hoàng Nam"
                ? "Hoàng Nam"
                : t.speaker === "Khánh Nhi"
                  ? "Khánh Nhi"
                  : idx % 2 === 0
                    ? "Khánh Nhi"
                    : "Hoàng Nam",
            text: String(t.text || "").replace(/[*#_`~]/g, "").trim(),
          }));
          break;
        }
      } catch {
        continue;
      }
    }

    if (script.length === 0) {
      script = [
        {
          speaker: "Khánh Nhi",
          text: `Chào mừng các bạn đến với LumiCast! Hôm nay tụi mình cùng khám phá chủ đề ${title} theo cách thật dễ nhớ nhé Hoàng Nam.`,
        },
        {
          speaker: "Hoàng Nam",
          text: `Chào Khánh Nhi và các bạn! Điểm hay nhất của bài này là: ${summary || "giúp mình hiểu bản chất vấn đề thay vì học thuộc lòng."}`,
        },
        {
          speaker: "Khánh Nhi",
          text: "Nghe ngắn gọn mà rõ ràng ghê! Các bạn hãy kết hợp ôn thêm thẻ Flashcard và thử giảng lại cho Lumi để nhớ sâu hơn nha.",
        },
      ];
    }

    // Bước 2: Tổng hợp giọng nói 2 MC tự nhiên bằng Gemini Native Multi-Speaker TTS
    const dialoguePrompt =
      "Hãy đọc đoạn hội thoại Podcast tiếng Việt sau với giọng tự nhiên, ấm áp, có ngữ điệu và cảm xúc như người thật đang trò chuyện thân mật:\n\n" +
      script.map((t) => `${t.speaker}: ${t.text}`).join("\n");

    const ttsRes = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: dialoguePrompt,
      config: {
        responseModalities: ["AUDIO"],
        speechConfig: {
          multiSpeakerVoiceConfig: {
            speakerVoiceConfigs: [
              {
                speaker: "Khánh Nhi",
                voiceConfig: { prebuiltVoiceConfig: { voiceName: "Aoede" } },
              },
              {
                speaker: "Hoàng Nam",
                voiceConfig: { prebuiltVoiceConfig: { voiceName: "Puck" } },
              },
            ],
          },
        },
      },
    });

    const audioPart = ttsRes.candidates?.[0]?.content?.parts?.find(
      (p) => p.inlineData?.data
    );
    const b64Pcm = audioPart?.inlineData?.data;

    if (!b64Pcm) {
      throw new Error("Không nhận được dữ liệu âm thanh từ Gemini TTS.");
    }

    const pcmBuf = Buffer.from(b64Pcm, "base64");
    const wavBuf = pcmToWavBuffer(pcmBuf, 24000, 1, 16);

    return NextResponse.json({
      script,
      audioBase64: wavBuf.toString("base64"),
      mimeType: "audio/wav",
      engine: "gemini-2.5-flash-preview-tts",
    });
  } catch (error) {
    console.error("[/api/podcast Error]", error);
    const msg =
      error instanceof Error
        ? error.message
        : "Không thể tạo âm thanh Podcast lúc này.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
