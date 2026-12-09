import { GoogleGenAI } from "@google/genai";
import {
  ChatMessage,
  ExtractedChapter,
  Flashcard,
  OutlineData,
  QuizQuestion,
  SlideDeck,
  StudyMaterialKind,
  StudyNotebook,
} from "@/types/luminote";
import { splitTextIntoChapters } from "@/lib/document-parser";
import { createInitialFSRS } from "@/lib/fsrs";
import { uid } from "@/lib/utils";

interface GeneratedStudyBundle {
  title: string;
  outline: OutlineData;
  flashcards: Omit<Flashcard, "fsrs">[];
  quiz: QuizQuestion[];
  slideDeck: SlideDeck;
}

const FALLBACK_MODELS = [
  "gemini-3.5-flash",
  "gemini-3.5-flash-lite",
  "gemini-flash-latest",
  "gemini-flash-lite-latest",
  "gemini-3.0-flash",
];

function getGeminiClient(overrideKey?: string): {
  client: GoogleGenAI | null;
  model: string;
} {
  const serverKey = (process.env.GEMINI_API_KEY || "").trim();
  const userKey = (overrideKey || "").trim();
  const apiKey =
    userKey && !userKey.startsWith("AQ.Ab8RN6Kl")
      ? userKey
      : serverKey || userKey;
  const model = (process.env.GEMINI_MODEL || "gemini-3.5-flash").trim();
  if (!apiKey) return { client: null, model };

  return { client: new GoogleGenAI({ apiKey }), model };
}

async function generateWithFallback(
  client: GoogleGenAI,
  preferredModel: string,
  params: Omit<
    Parameters<GoogleGenAI["models"]["generateContent"]>[0],
    "model"
  >
) {
  const candidates = [
    preferredModel,
    ...FALLBACK_MODELS.filter((m) => m !== preferredModel),
  ];
  let lastErr: unknown;
  for (const m of candidates) {
    try {
      const res = await client.models.generateContent({
        ...params,
        model: m,
      });
      return { res, usedModel: m };
    } catch (err) {
      lastErr = err;
      const msg = err instanceof Error ? err.message : String(err);
      if (
        msg.includes("404") ||
        msg.includes("NOT_FOUND") ||
        msg.includes("no longer available") ||
        msg.includes("503") ||
        msg.includes("UNAVAILABLE") ||
        msg.includes("429")
      ) {
        continue;
      }
      throw err;
    }
  }
  throw lastErr;
}

export async function verifyGeminiApiKey(
  overrideKey?: string
): Promise<{ ok: boolean; model: string; message: string }> {
  const { client, model } = getGeminiClient(overrideKey);
  if (!client) {
    return {
      ok: false,
      model,
      message:
        "Chưa tìm thấy GEMINI_API_KEY. Hãy dán key vào ô cấu hình AI hoặc file .env.local.",
    };
  }
  try {
    const { res, usedModel } = await generateWithFallback(client, model, {
      contents: "Trả lời đúng 1 từ: OK",
    });
    if (res.text) {
      return {
        ok: true,
        model: usedModel,
        message: `Kết nối thành công với Google Gemini (${usedModel})!`,
      };
    }
    return {
      ok: false,
      model,
      message: "Phản hồi từ Gemini trống. Vui lòng kiểm tra lại key.",
    };
  } catch (err) {
    const msg =
      err instanceof Error ? err.message : "Không thể xác thực API Key.";
    return {
      ok: false,
      model,
      message: `Lỗi xác thực Gemini API: ${msg.slice(0, 180)}`,
    };
  }
}

export async function extractTextFromMediaWithGemini(params: {
  base64Data: string;
  mimeType: string;
  fileName: string;
  customApiKey?: string;
}): Promise<string> {
  const { base64Data, mimeType, fileName, customApiKey } = params;
  const { client, model } = getGeminiClient(customApiKey);
  if (!client) {
    throw new Error(
      "Chưa cấu hình khóa kết nối Google Gemini AI. Vui lòng bấm nút 'Cấu hình AI' ở thanh trên cùng để nhập Gemini API Key trước khi nhận diện Ảnh / PDF Scan / Ghi âm."
    );
  }

  const isAudio = mimeType.startsWith("audio/");
  const isPdf = mimeType === "application/pdf";
  const instruction = isAudio
    ? `Hãy nghe file ghi âm bài giảng "${fileName}" và bóc băng (transcribe) chi tiết, mạch lạc sang tiếng Việt, chia thành các mốc [Đoạn 1], [Đoạn 2]... TUYỆT ĐỐI KHÔNG tự bịa thêm thông tin ngoài file.`
    : isPdf
      ? `File PDF "${fileName}" là tài liệu dạng ảnh chụp (scan). Hãy đọc (OCR) toàn bộ nội dung chữ, bảng biểu và công thức từ mọi trang trong file PDF này sang tiếng Việt chính xác, giữ nguyên mốc [Trang 1], [Trang 2]... TUYỆT ĐỐI KHÔNG tự bịa thêm kiến thức ngoài file.`
      : `Hãy đọc và số hóa (OCR) toàn bộ chữ viết tay, chữ in, công thức và sơ đồ trong ảnh "${fileName}" sang văn bản tiếng Việt rõ ràng, đánh dấu đầu đoạn là [Trang 1]. TUYỆT ĐỐI KHÔNG tự bịa thông tin.`;

  const { res: response } = await generateWithFallback(client, model, {
    contents: [
      {
        inlineData: {
          data: base64Data,
          mimeType,
        },
      },
      { text: instruction },
    ],
  });

  const extracted = (response.text || "").trim();
  if (extracted.length < 20) {
    throw new Error(
      "Không nhận diện được đủ chữ hoặc âm thanh rõ ràng từ tệp này. Vui lòng thử lại với ảnh chụp sáng rõ hơn."
    );
  }
  return extracted;
}

function extractJsonBlock(raw: string): string {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced?.[1]) return fenced[1].trim();
  const firstBrace = trimmed.indexOf("{");
  const lastBrace = trimmed.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    return trimmed.slice(firstBrace, lastBrace + 1);
  }
  return trimmed;
}

export async function generateStudyBundle(params: {
  rawText: string;
  sourceName: string;
  sourceType: StudyNotebook["sourceType"];
  enrichmentEnabled: boolean;
  selectedOutputs?: StudyMaterialKind[];
  chapters?: ExtractedChapter[];
  customApiKey?: string;
}): Promise<StudyNotebook> {
  const {
    rawText,
    sourceName,
    sourceType,
    enrichmentEnabled,
    selectedOutputs,
    chapters,
    customApiKey,
  } = params;
  const { client, model } = getGeminiClient(customApiKey);
  const now = new Date().toISOString();

  if (!client) {
    throw new Error(
      "Hệ thống chưa có GEMINI_API_KEY để phân tích AI thật. Vui lòng cấu hình GEMINI_API_KEY trên máy chủ hoặc bấm nút 'Cấu hình AI' ở góc trên phải rồi bấm 'Thử lại'."
    );
  }

  const activeOutputs: StudyMaterialKind[] =
    selectedOutputs && selectedOutputs.length > 0
      ? selectedOutputs
      : ["outline", "mindmap", "flashcards", "quiz", "slides", "podcast", "shorts"];

  let textForPrompt = rawText;

  try {
    if (rawText.length > 180000) {
      const chunkSize = 90000;
      const chunks: string[] = [];
      for (let i = 0; i < rawText.length; i += chunkSize) {
        chunks.push(rawText.slice(i, i + chunkSize));
      }
      const distilledParts: string[] = [];
      for (let i = 0; i < chunks.length; i++) {
        const { res: partRes } = await generateWithFallback(client, model, {
          contents: `Hãy trích xuất trung thực mọi khái niệm, định nghĩa, số liệu, công thức và ý chính (giữ nguyên mốc [Trang]/[Slide]/[Nguồn]) từ phần ${i + 1}/${chunks.length} của tài liệu "${sourceName}" bằng tiếng Việt:\n\n${chunks[i]}`,
          config: { temperature: 0.2 },
        });
        if (partRes.text) {
          distilledParts.push(partRes.text.trim());
        }
      }
      if (distilledParts.length > 0) {
        textForPrompt = distilledParts.join("\n\n---\n\n");
      }
    }

    const wantFlashcards = activeOutputs.includes("flashcards");
    const wantQuiz = activeOutputs.includes("quiz");
    const wantSlides = activeOutputs.includes("slides");

    const prompt = `Bạn là Lumi — chuyên gia thiết kế học liệu chuẩn sư phạm của nền tảng LumiNote ("LumiNote – Thắp sáng tri thức").
Hãy phân tích TÀI LIỆU GỐC dưới đây và trả về DUY NHẤT một JSON hợp lệ theo đúng cấu trúc sau:

{
  "title": "Tiêu đề ngắn gọn, chuẩn xác bằng tiếng Việt phản ánh đúng nội dung tài liệu",
  "outline": {
    "summary": "Tóm tắt tổng quan 2-3 câu súc tích, trung thực 100% theo tài liệu",
    "sections": [
      {
        "id": "sec_1",
        "heading": "Tên chương / mục rõ ràng",
        "cue": "Câu hỏi gợi nhớ kiểu Cornell / nhánh chính Mindmap",
        "content": "Giải thích mạch lạc, dễ hiểu",
        "keyPoints": ["Ý cốt lõi 1", "Ý cốt lõi 2", "Ý cốt lõi 3"],
        "sourceType": "source",
        "citation": "${sourceName} • Trang X (hoặc Slide X / Đoạn X)"
      }
    ],
    "comparisonTable": {
      "title": "Bảng đối chiếu khái niệm trọng tâm trong tài liệu",
      "headers": ["Tiêu chí", "Khái niệm A", "Khái niệm B"],
      "rows": [["Đặc điểm", "...", "..."]]
    }
  },
  "flashcards": [
    {
      "id": "fc_1",
      "front": "Câu hỏi hoặc thuật ngữ ngắn gọn, dễ ghi nhớ",
      "back": "Đáp án súc tích, rõ ý cốt lõi",
      "hint": "Gợi ý nhớ nhanh",
      "citation": "${sourceName} • Trang X"
    }
  ],
  "quiz": [
    {
      "id": "q_1",
      "question": "Câu hỏi trắc nghiệm kiểm tra hiểu bài",
      "options": ["Phương án A", "Phương án B", "Phương án C", "Phương án D"],
      "correctIndex": 0,
      "explanation": "Giải thích rõ vì sao đáp án này đúng dựa trên tài liệu",
      "memoryTip": "Mẹo ghi nhớ nhanh trong 1 câu",
      "citation": "${sourceName} • Trang X",
      "bloomLevel": "Nhận biết | Thông hiểu | Vận dụng | Vận dụng cao"
    }
  ],
  "slideDeck": {
    "title": "Tên bài thuyết trình",
    "subtitle": "Tổng hợp từ ${sourceName}",
    "slides": [
      {
        "id": "s_1",
        "title": "Tiêu đề slide",
        "subtitle": "Ý dẫn ngắn",
        "bullets": ["Ý chính 1", "Ý chính 2", "Ý chính 3"],
        "speakerNotes": "Lời dẫn thuyết trình tự nhiên",
        "layout": "title | content | two-column | summary"
      }
    ],
    "predictedQA": [
      {
        "question": "Câu hỏi phản biện nâng cao",
        "suggestedAnswer": "Gợi ý trả lời bám sát tài liệu"
      }
    ]
  }
}

QUY TẮC CHẤT LƯỢNG AI BẮT BUỘC:
1. KHÔNG TỰ BỊA NỘI DUNG: Mọi mục "sourceType": "source", mọi flashcard và câu quiz PHẢI lấy từ thông tin có thật trong TÀI LIỆU GỐC dưới đây, kèm trích dẫn tên tài liệu + chương/trang/slide (ví dụ: "${sourceName} • Trang 2" hoặc "${sourceName} • Slide 3").
2. Tạo 4–6 mục trong "outline.sections". ${
      enrichmentEnabled
        ? 'Chỉ tạo tối đa 1 mục có "sourceType": "enrichment" và "citation": "Lumi Mở rộng" để liên hệ ví dụ thực tiễn, tách biệt hoàn toàn với nội dung gốc.'
        : 'Tất cả mục đặt "sourceType": "source", tuyệt đối không thêm thông tin ngoài tài liệu.'
    }
3. ${
      wantFlashcards
        ? 'Tạo 6–8 thẻ "flashcards" ngắn gọn, dễ thuộc.'
        : 'Trả mảng rỗng [] cho "flashcards".'
    }
4. ${
      wantQuiz
        ? 'Tạo 5–6 câu "quiz" phân bổ đủ các mức độ khó theo thang Bloom ("Nhận biết", "Thông hiểu", "Vận dụng", "Vận dụng cao"), luôn có đáp án và giải thích chi tiết.'
        : 'Trả mảng rỗng [] cho "quiz".'
    }
5. ${
      wantSlides
        ? 'Tạo 5–6 slide trong "slideDeck.slides" (slide đầu layout "title", slide cuối layout "summary") và 3–5 câu trong "predictedQA".'
        : 'Trong "slideDeck", trả "slides": [] và "predictedQA": [].'
    }

TÀI LIỆU GỐC (${sourceName}):
"""
${textForPrompt}
"""`;

    const { res: response } = await generateWithFallback(client, model, {
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        temperature: 0.3,
      },
    });

    const rawJson = extractJsonBlock(response.text || "");
    const parsed = JSON.parse(rawJson) as GeneratedStudyBundle;
    const computedChapters =
      chapters && chapters.length > 0
        ? chapters
        : splitTextIntoChapters(rawText);

    return {
      id: uid("nb"),
      title: parsed.title || sourceName,
      sourceName,
      sourceType,
      rawText,
      createdAt: now,
      updatedAt: now,
      aiMode: "gemini",
      enrichmentEnabled,
      chapters: computedChapters,
      selectedOutputs: activeOutputs,
      outline: parsed.outline || { summary: "", sections: [] },
      flashcards: (parsed.flashcards || []).map((fc, i) => ({
        ...fc,
        id: fc.id || uid(`fc_${i}`),
        fsrs: createInitialFSRS(),
      })),
      quiz: (parsed.quiz || []).map((q, i) => ({
        ...q,
        id: q.id || uid(`q_${i}`),
      })),
      slideDeck: parsed.slideDeck || {
        title: parsed.title || sourceName,
        subtitle: sourceName,
        slides: [],
        predictedQA: [],
      },
      chatHistory: [
        {
          id: uid("msg"),
          role: "lumi",
          content: `Chào bạn! Mình là **Lumi AI Tutor**. Mình đã đọc xong toàn bộ tài liệu **${parsed.title || sourceName}** (${computedChapters.length} phần). Bạn có thể hỏi bất kỳ khái niệm nào hoặc bôi chọn một đoạn trong tài liệu để mình giải thích có dẫn nguồn nhé!`,
          citation: sourceName,
          timestamp: now,
        },
      ],
      stats: {
        quizAttempts: 0,
        cardsReviewed: 0,
      },
    };
  } catch (err) {
    console.error("[LumiNote Gemini Ingest Error]", err);
    const errMsg = err instanceof Error ? err.message : String(err);
    throw new Error(
      `AI không thể hoàn tất phân tích tài liệu (${errMsg.slice(0, 140)}). Vui lòng bấm 'Thử lại' sau vài giây.`
    );
  }
}

/**
 * Truy xuất các đoạn văn bản liên quan nhất (RAG Chunk Retrieval) trên toàn bộ tài liệu dài
 * để Lumi AI Tutor trả lời chính xác cả ở các trang cuối giáo trình.
 */
function retrieveRelevantChunks(
  rawText: string,
  query: string,
  maxChars = 16000
): string {
  if (rawText.length <= maxChars) return rawText;

  const blocks = rawText
    .split(/\n(?=\[(?:Trang|Slide|Đoạn|\d{2}:)|===\s*\[Nguồn)/i)
    .map((b) => b.trim())
    .filter(Boolean);

  const chunks =
    blocks.length > 1
      ? blocks
      : Array.from(
          { length: Math.ceil(rawText.length / 2000) },
          (_, i) => `[Đoạn ${i + 1}]\n${rawText.slice(i * 2000, (i + 1) * 2000)}`
        );

  const keywords = query
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 2);

  const scored = chunks.map((chunk, idx) => {
    const lower = chunk.toLowerCase();
    let score = idx === 0 ? 1 : 0; // Ưu tiên nhẹ phần mở đầu chứa tổng quan
    for (const kw of keywords) {
      if (lower.includes(kw)) score += 3;
    }
    return { chunk, idx, score };
  });

  scored.sort((a, b) => b.score - a.score || a.idx - b.idx);

  const picked: { idx: number; chunk: string }[] = [];
  let used = 0;
  for (const item of scored) {
    if (used + item.chunk.length > maxChars && picked.length > 0) continue;
    picked.push({ idx: item.idx, chunk: item.chunk });
    used += item.chunk.length;
    if (used >= maxChars) break;
  }

  picked.sort((a, b) => a.idx - b.idx);
  return picked.map((p) => p.chunk).join("\n\n");
}

export async function generateSocraticReply(params: {
  notebookTitle: string;
  sourceName?: string;
  rawText: string;
  history: ChatMessage[];
  userMessage: string;
  customApiKey?: string;
}): Promise<{
  reply: string;
  citation?: string;
  insufficientSource?: boolean;
  aiMode: "gemini";
}> {
  const {
    notebookTitle,
    sourceName,
    rawText,
    history,
    userMessage,
    customApiKey,
  } = params;
  const { client, model } = getGeminiClient(customApiKey);

  if (!client) {
    throw new Error(
      "Chưa có kết nối Gemini API Key. Vui lòng kiểm tra cấu hình AI ở góc trên phải rồi thử gửi lại câu hỏi."
    );
  }

  const relevantContext = retrieveRelevantChunks(rawText, userMessage, 16000);
  const recentHistory = history
    .slice(-6)
    .map((m) => `${m.role === "user" ? "Sinh viên" : "Lumi"}: ${m.content}`)
    .join("\n");

  const docLabel = sourceName || notebookTitle;

  const prompt = `Bạn là Lumi AI Tutor — trợ lý học tập thông minh theo tài liệu của LumiNote.
Trả về DUY NHẤT một JSON hợp lệ theo cấu trúc:
{
  "reply": "Câu trả lời rõ ràng, sư phạm, dễ hiểu bằng tiếng Việt (dưới 180 từ), cuối câu có thể đặt 1 câu hỏi nhỏ gợi mở tư duy",
  "citation": "Tên tài liệu + Trang/Slide/Đoạn được trích dẫn (ví dụ: '${docLabel} • Trang 2'), hoặc 'Ngoài phạm vi tài liệu' nếu tài liệu không đề cập",
  "insufficientSource": false
}

QUY TẮC BẮT BUỘC:
1. ƯU TIÊN TUYỆT ĐỐI TÀI LIỆU GỐC: Chỉ sử dụng dữ liệu từ phần TÀI LIỆU TRUY XUẤT bên dưới để khẳng định kiến thức. KHÔNG tự bịa thông tin không có trong tài liệu rồi trình bày như có trong sách.
2. KHI TÀI LIỆU KHÔNG ĐỦ THÔNG TIN: Nếu câu hỏi của sinh viên hỏi về chủ đề hoàn toàn không có hoặc tài liệu không đủ dữ liệu để kết luận, BẮT BUỘC đặt "insufficientSource": true, đặt "citation": "Không tìm thấy trong ${docLabel}", và mở đầu "reply" bằng câu thông báo rõ ràng: "Trong tài liệu '${docLabel}' hiện chưa đề cập đủ thông tin về câu hỏi này." Sau đó mới gợi ý ngắn gọn hướng tìm hiểu tham khảo và ghi rõ đó là gợi ý ngoài tài liệu.
3. Khi tài liệu CÓ thông tin, đặt "insufficientSource": false và ghi rõ mốc Trang / Slide / Đoạn trong "citation".

TÀI LIỆU TRUY XUẤT (${docLabel}):
"""
${relevantContext}
"""

Lịch sử hội thoại:
${recentHistory}

Câu hỏi của sinh viên: ${userMessage}`;

  const { res: response } = await generateWithFallback(client, model, {
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      temperature: 0.35,
    },
  });

  try {
    const rawJson = extractJsonBlock(response.text || "");
    const parsed = JSON.parse(rawJson) as {
      reply?: string;
      citation?: string;
      insufficientSource?: boolean;
    };
    return {
      reply:
        parsed.reply?.trim() ||
        "Mình chưa trích xuất được câu trả lời rõ ràng, bạn thử đặt câu hỏi cụ thể hơn nhé!",
      citation: parsed.citation || docLabel,
      insufficientSource: Boolean(parsed.insufficientSource),
      aiMode: "gemini",
    };
  } catch {
    return {
      reply: (response.text || "").trim(),
      citation: docLabel,
      insufficientSource: false,
      aiMode: "gemini",
    };
  }
}
