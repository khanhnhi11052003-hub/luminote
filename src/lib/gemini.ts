import { GoogleGenAI } from "@google/genai";
import {
  ChatMessage,
  Flashcard,
  OutlineData,
  OutlineSection,
  QuizQuestion,
  SlideDeck,
  StudyNotebook,
} from "@/types/luminote";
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
  // Ưu tiên key hợp lệ từ server nếu người dùng lỡ lưu key cũ/lỗi trên trình duyệt
  const apiKey =
    userKey && !userKey.startsWith("AQ.Ab8RN6Kl") ? userKey : serverKey || userKey;
  const model = (process.env.GEMINI_MODEL || "gemini-3.5-flash").trim();
  if (!apiKey) return { client: null, model };

  return { client: new GoogleGenAI({ apiKey }), model };
}

async function generateWithFallback(
  client: GoogleGenAI,
  preferredModel: string,
  params: Omit<Parameters<GoogleGenAI["models"]["generateContent"]>[0], "model">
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
      // Thử model dự phòng nếu model hiện tại không khả dụng (404) hoặc đang quá tải tạm thời (503/429)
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
      message: "Chưa tìm thấy GEMINI_API_KEY. Hãy dán key vào ô bên dưới hoặc file .env.local.",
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
    const msg = err instanceof Error ? err.message : "Không thể xác thực API Key.";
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
      "Tính năng nhận diện Ảnh vở viết / Ghi âm bài giảng cần có Google Gemini API Key. Hãy bấm nút 'API Key' góc trên phải để dán key miễn phí từ Google AI Studio nhé!"
    );
  }

  const isAudio = mimeType.startsWith("audio/");
  const isPdf = mimeType === "application/pdf";
  const instruction = isAudio
    ? `Hãy nghe file ghi âm bài giảng "${fileName}" và bóc băng (transcribe) chi tiết, mạch lạc sang tiếng Việt, chia thành các mốc [Đoạn 1], [Đoạn 2]... và nhấn mạnh các ý quan trọng giảng viên lưu ý.`
    : isPdf
      ? `File PDF "${fileName}" là tài liệu dạng ảnh chụp (scan). Hãy đọc (OCR) toàn bộ nội dung chữ, bảng biểu và công thức từ mọi trang trong file PDF này sang tiếng Việt chính xác, giữ nguyên mốc [Trang 1], [Trang 2]... TUYỆT ĐỐI KHÔNG tự bịa thêm kiến thức ngoài file.`
      : `Hãy đọc và số hóa (OCR) toàn bộ chữ viết tay, chữ in, công thức và sơ đồ trong ảnh "${fileName}" sang văn bản tiếng Việt rõ ràng, đánh dấu đầu đoạn là [Trang 1].`;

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
      "Không nhận diện được đủ chữ/âm thanh rõ ràng từ file này. Hãy thử ảnh chụp sáng rõ hơn hoặc file âm thanh rõ tiếng hơn."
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
  customApiKey?: string;
}): Promise<StudyNotebook> {
  const { rawText, sourceName, sourceType, enrichmentEnabled, customApiKey } = params;
  const { client, model } = getGeminiClient(customApiKey);
  const now = new Date().toISOString();

  // Không giới hạn độ dài văn bản: hỗ trợ trọn vẹn cửa sổ ngữ cảnh lớn của Gemini (tới ~500.000 ký tự).
  // Nếu tài liệu siêu dài (> 180.000 ký tự), tự động chia đoạn để tóm tắt tinh lọc trước khi tổng hợp.
  let textForPrompt = rawText;

  if (client) {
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
            contents: `Hãy trích xuất đầy đủ mọi khái niệm, định nghĩa, số liệu, công thức và ý chính (giữ nguyên mốc [Trang]/[File]) từ phần ${i + 1}/${chunks.length} của tài liệu sau bằng tiếng Việt:\n\n${chunks[i]}`,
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

      const prompt = `Bạn là Lumi — chuyên gia thiết kế học liệu chuẩn sư phạm của hệ sinh thái LumiNote (Việt Nam).
Hãy phân tích tài liệu dưới đây và trả về DUY NHẤT một JSON hợp lệ (không thêm văn bản giải thích ngoài JSON) theo đúng cấu trúc sau:

{
  "title": "Tiêu đề ngắn gọn, súc tích bằng tiếng Việt cho bộ tài liệu",
  "outline": {
    "summary": "Đoạn tóm tắt tổng quan 2-3 câu dễ hiểu",
    "sections": [
      {
        "id": "sec_1",
        "heading": "Tên mục rõ ràng",
        "cue": "Câu hỏi gợi nhớ kiểu Cornell",
        "content": "Giải thích chi tiết, mạch lạc",
        "keyPoints": ["Ý chính 1", "Ý chính 2", "Ý chính 3"],
        "sourceType": "source",
        "citation": "Từ tài liệu gốc - Trang X hoặc Đoạn X"
      }
    ],
    "comparisonTable": {
      "title": "Bảng so sánh các khái niệm trọng tâm",
      "headers": ["Tiêu chí", "Khái niệm A", "Khái niệm B"],
      "rows": [["Điểm 1", "...", "..."]]
    }
  },
  "flashcards": [
    {
      "id": "fc_1",
      "front": "Câu hỏi / Khái niệm mặt trước",
      "back": "Đáp án súc tích mặt sau",
      "hint": "Gợi ý ngắn",
      "citation": "Từ tài liệu gốc - Trang X"
    }
  ],
  "quiz": [
    {
      "id": "q_1",
      "question": "Câu hỏi trắc nghiệm",
      "options": ["Đáp án A", "Đáp án B", "Đáp án C", "Đáp án D"],
      "correctIndex": 0,
      "explanation": "Giải thích vì sao đúng và các phương án khác sai",
      "memoryTip": "Mẹo ghi nhớ nhanh trong 1 câu",
      "citation": "Từ tài liệu gốc - Trang X",
      "bloomLevel": "Nhận biết | Thông hiểu | Vận dụng | Vận dụng cao"
    }
  ],
  "slideDeck": {
    "title": "Tên bài thuyết trình",
    "subtitle": "Phụ đề ngắn",
    "slides": [
      {
        "id": "s_1",
        "title": "Tiêu đề slide",
        "subtitle": "Ý dẫn ngắn",
        "bullets": ["Ý ngắn 1", "Ý ngắn 2", "Ý ngắn 3"],
        "speakerNotes": "Kịch bản nói tự nhiên cho người thuyết trình",
        "layout": "title | content | two-column | summary"
      }
    ],
    "predictedQA": [
      {
        "question": "Câu hỏi phản biện giảng viên có thể hỏi",
        "suggestedAnswer": "Gợi ý cách trả lời tự tin, ngắn gọn"
      }
    ]
  }
}

Yêu cầu bắt buộc:
- TUYỆT ĐỐI CHỈ sử dụng kiến thức và chủ đề có trong TÀI LIỆU GỐC dưới đây. KHÔNG BAO GIỜ tự suy đoán hay bịa ra môn học khác dựa vào tên file.
- Ngôn ngữ: Tiếng Việt học thuật tự nhiên, rõ ràng.
- Tạo 4–6 mục trong "outline.sections". ${
        enrichmentEnabled
          ? 'Tạo ít nhất 1 mục có "sourceType": "enrichment" và "citation": "Lumi Mở rộng" để bổ sung ví dụ thực tế tại Việt Nam hoặc kiến thức mở rộng hữu ích; các mục bám tài liệu gốc đặt "sourceType": "source".'
          : 'Tất cả mục chỉ bám sát tài liệu gốc với "sourceType": "source".'
      }
- Tạo 5–6 thẻ "flashcards".
- Tạo 4–5 câu "quiz" đa dạng mức độ Bloom ("Nhận biết", "Thông hiểu", "Vận dụng", "Vận dụng cao").
- Tạo 5–6 slide trong "slideDeck.slides" (slide đầu layout "title", slide cuối layout "summary") và 3–5 câu trong "predictedQA".

TÀI LIỆU GỐC (${sourceName}):
"""
${textForPrompt}
"""`;

      const { res: response } = await generateWithFallback(client, model, {
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          temperature: 0.4,
        },
      });

      const rawJson = extractJsonBlock(response.text || "");
      const parsed = JSON.parse(rawJson) as GeneratedStudyBundle;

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
        outline: parsed.outline,
        flashcards: (parsed.flashcards || []).map((fc, i) => ({
          ...fc,
          id: fc.id || uid(`fc_${i}`),
          fsrs: createInitialFSRS(),
        })),
        quiz: (parsed.quiz || []).map((q, i) => ({
          ...q,
          id: q.id || uid(`q_${i}`),
        })),
        slideDeck: parsed.slideDeck,
        chatHistory: [
          {
            id: uid("msg"),
            role: "lumi",
            content: `Mình đã phân tích xong tài liệu **${parsed.title || sourceName}** bằng **Google Gemini**! Bạn muốn ôn tập phần nào trước, hay thử giải thích lại một ý chính để mình đặt câu hỏi gợi mở theo phương pháp Socratic nhé?`,
            timestamp: now,
          },
        ],
        stats: {
          quizAttempts: 0,
          cardsReviewed: 0,
        },
      };
    } catch (err) {
      console.error("[LumiNote Gemini Error]", err);
      const errMsg = err instanceof Error ? err.message : String(err);
      throw new Error(
        `Gemini AI tạm thời gặp lỗi khi biên soạn (${errMsg.slice(0, 120)}). Vui lòng thử bấm lại sau vài giây!`
      );
    }
  }

  return buildDemoNotebookFromText({
    rawText,
    sourceName,
    sourceType,
    enrichmentEnabled,
  });
}

function buildDemoNotebookFromText(params: {
  rawText: string;
  sourceName: string;
  sourceType: StudyNotebook["sourceType"];
  enrichmentEnabled: boolean;
}): StudyNotebook {
  const { rawText, sourceName, sourceType, enrichmentEnabled } = params;
  const now = new Date().toISOString();

  const paragraphs = rawText
    .split(/\n+/)
    .map((p) => p.trim())
    .filter((p) => p.length > 25);

  const cleanTitle = sourceName.replace(/\.(pdf|docx|txt|md)$/i, "").replace(/[_-]+/g, " ");
  const title = cleanTitle.length > 3 ? cleanTitle : "Tài liệu học tập mới";

  const chunks = paragraphs.slice(0, 4);
  if (chunks.length === 0) {
    chunks.push(rawText.slice(0, 300) || "Nội dung tài liệu đang được xử lý ở chế độ Demo.");
  }

  const sections: OutlineSection[] = chunks.map((chunk, idx) => {
    const sentences = chunk.split(/(?<=[.!?])\s+/).filter(Boolean);
    return {
      id: uid(`sec_${idx}`),
      heading: `${idx + 1}. Trọng tâm đoạn ${idx + 1}`,
      cue: `Ý cốt lõi nhất trong phần ${idx + 1} là gì?`,
      content: chunk.slice(0, 360),
      keyPoints: sentences.slice(0, 3).map((s) => s.slice(0, 140)),
      sourceType: "source" as const,
      citation: `Từ tài liệu gốc - Đoạn ${idx + 1}`,
    };
  });

  if (enrichmentEnabled) {
    sections.push({
      id: uid("sec_enrich"),
      heading: `${sections.length + 1}. Liên hệ thực tiễn & Góc nhìn mở rộng`,
      cue: "Kiến thức này áp dụng vào bài thi / thực tế như thế nào?",
      content:
        "Khi ôn tập tài liệu này, hãy kết nối các khái niệm chính với tình huống thực tế và tự đặt câu hỏi 'Tại sao?' cho từng luận điểm. (Nhập GEMINI_API_KEY để Lumi phân tích sâu hơn bằng AI thực tế).",
      keyPoints: [
        "Tách biệt rõ định nghĩa gốc và ví dụ minh họa.",
        "Dùng Flashcard FSRS ôn lại sau 1 ngày và 4 ngày để tránh đường cong quên lãng.",
      ],
      sourceType: "enrichment",
      citation: "Lumi Mở rộng",
    });
  }

  const flashcards: Flashcard[] = chunks.map((chunk, idx) => ({
    id: uid(`fc_${idx}`),
    front: `Trình bày nội dung chính của Phần ${idx + 1} trong "${title}"?`,
    back: chunk.slice(0, 220),
    hint: "Nhớ lại các từ khóa nổi bật ở đoạn đầu.",
    citation: `Từ tài liệu gốc - Đoạn ${idx + 1}`,
    fsrs: createInitialFSRS(),
  }));

  const quiz: QuizQuestion[] = chunks.slice(0, 3).map((chunk, idx) => {
    const snippet = chunk.slice(0, 95);
    return {
      id: uid(`q_${idx}`),
      question: `Nhận định nào sau đây phù hợp nhất với nội dung Phần ${idx + 1} của tài liệu "${title}"?`,
      options: [
        `${snippet}...`,
        "Tài liệu khẳng định nội dung này không có ứng dụng thực tiễn.",
        "Khái niệm này hoàn toàn mâu thuẫn với phần mở đầu.",
        "Không có phương án nào được đề cập trong tài liệu.",
      ],
      correctIndex: 0,
      explanation: `Nội dung được trích trực tiếp từ Đoạn ${idx + 1} của tài liệu gốc bạn vừa tải lên.`,
      memoryTip: "Đọc kỹ câu chủ đề ở đầu mỗi đoạn để nắm ý chính nhanh nhất.",
      citation: `Từ tài liệu gốc - Đoạn ${idx + 1}`,
      bloomLevel: idx === 0 ? "Nhận biết" : idx === 1 ? "Thông hiểu" : "Vận dụng",
    };
  });

  const slideDeck: SlideDeck = {
    title,
    subtitle: `Tổng hợp tự động bởi LumiNote từ ${sourceName}`,
    slides: [
      {
        id: uid("s_0"),
        title,
        subtitle: `Biên soạn từ ${sourceName}`,
        bullets: [],
        speakerNotes: `Chào mọi người, hôm nay mình sẽ tóm tắt những điểm quan trọng nhất từ tài liệu ${title}.`,
        layout: "title",
      },
      ...sections.slice(0, 4).map((sec, i) => ({
        id: uid(`s_${i + 1}`),
        title: sec.heading,
        subtitle: sec.cue,
        bullets: sec.keyPoints.length > 0 ? sec.keyPoints : [sec.content.slice(0, 140)],
        speakerNotes: `Ở slide này, nhấn mạnh: ${sec.content.slice(0, 200)}`,
        layout: (i === sections.length - 1 ? "summary" : "content") as "content" | "summary",
      })),
    ],
    predictedQA: [
      {
        question: `Điểm quan trọng nhất cần nhớ trong tài liệu "${title}" là gì?`,
        suggestedAnswer: chunks[0].slice(0, 180),
      },
      {
        question: "Làm thế nào để kiểm chứng độ chính xác của phần tóm tắt này?",
        suggestedAnswer: "Mỗi mục trong LumiNote đều gắn trích dẫn nguồn gốc giúp đối chiếu lại tài liệu gốc chỉ trong 1 giây.",
      },
    ],
  };

  return {
    id: uid("nb"),
    title,
    sourceName,
    sourceType,
    rawText,
    createdAt: now,
    updatedAt: now,
    aiMode: "demo",
    enrichmentEnabled,
    outline: {
      summary: `Bản tổng hợp nhanh (chế độ Demo cục bộ) từ "${sourceName}". Thêm Google Gemini API Key trong phần Cài đặt hoặc file .env để kích hoạt phân tích AI chuyên sâu.`,
      sections,
      comparisonTable: {
        title: "So sánh cấu trúc học tập trên LumiNote",
        headers: ["Thành phần", "Mục đích sư phạm", "Nguồn dữ liệu"],
        rows: [
          ["Đề cương trích dẫn", "Hiểu hệ thống & dễ đối chiếu", "Tài liệu gốc + Lumi Mở rộng"],
          ["Flashcard FSRS", "Ghi nhớ dài hạn theo đường cong quên lãng", "Tự động tách từ ý chính"],
          ["Slide .pptx", "Thuyết trình ngay kèm kịch bản nói", "Đồng bộ từ Đề cương"],
        ],
      },
    },
    flashcards,
    quiz,
    slideDeck,
    chatHistory: [
      {
        id: uid("msg"),
        role: "lumi",
        content: `Mình đã tạo xong bộ học liệu cho **${title}** (đang chạy ở **Chế độ Demo cục bộ** vì chưa có \`GEMINI_API_KEY\`). Bạn vẫn có thể trải nghiệm đầy đủ Đề cương, Flashcard FSRS, Quiz và Xuất Slide \`.pptx\`, hoặc bấm biểu tượng **Cài đặt** góc trên để nhập Gemini API Key nhé!`,
        timestamp: now,
      },
    ],
    stats: {
      quizAttempts: 0,
      cardsReviewed: 0,
    },
  };
}

export async function generateSocraticReply(params: {
  notebookTitle: string;
  rawText: string;
  history: ChatMessage[];
  userMessage: string;
  customApiKey?: string;
}): Promise<{ reply: string; citation?: string; aiMode: "gemini" | "demo" }> {
  const { notebookTitle, rawText, history, userMessage, customApiKey } = params;
  const { client, model } = getGeminiClient(customApiKey);

  if (client) {
    try {
      const recentHistory = history
        .slice(-6)
        .map((m) => `${m.role === "user" ? "Người học" : "Lumi"}: ${m.content}`)
        .join("\n");

      const prompt = `Bạn là Lumi — gia sư AI theo triết lý Socratic Guardrails của LumiNote.
Nguyên tắc bắt buộc:
1. KHÔNG giải hộ trọn vẹn hoặc đưa ngay đáp án máy móc nếu người học đang hỏi bài tập.
2. Luôn khen ngợi nỗ lực, giải thích ngắn gọn phần cốt lõi bám sát tài liệu gốc (có trích dẫn đoạn/trang nếu thấy), rồi đặt 1 câu hỏi gợi mở ngắn để người học tự suy luận bước tiếp theo.
3. Giọng điệu thân thiện, ấm áp, tự nhiên bằng tiếng Việt, trả lời súc tích dưới 150 từ.

Tên tài liệu: ${notebookTitle}
Trích đoạn tài liệu gốc:
"""
${rawText.slice(0, 12000)}
"""

Lịch sử gần đây:
${recentHistory}

Câu hỏi mới của người học: ${userMessage}`;

      const { res: response } = await generateWithFallback(client, model, {
        contents: prompt,
        config: { temperature: 0.5 },
      });

      return {
        reply: response.text?.trim() || "Mình chưa kịp nghe rõ, bạn diễn đạt lại giúp mình nhé!",
        aiMode: "gemini",
      };
    } catch (err) {
      console.error("[LumiNote Socratic Chat Error]", err);
    }
  }

  // Fallback Socratic demo response
  const lower = userMessage.toLowerCase();
  if (lower.includes("ví dụ") || lower.includes("thực tế")) {
    return {
      reply: `Câu hỏi rất hay! Trước khi mình gợi ý ví dụ về **${notebookTitle}**, bạn thử nghĩ xem trong đời sống hằng ngày ở Việt Nam có tình huống nào giống với quy luật trong tài liệu không? Gợi ý: hãy nhìn vào phần **[Lumi Mở rộng]** trong tab Đề cương nhé!`,
      citation: "Chế độ Socratic Demo",
      aiMode: "demo",
    };
  }

  return {
    reply: `Mình rất thích cách bạn đặt câu hỏi về **"${userMessage.slice(0, 60)}"**! Theo tinh thần **Socratic** của LumiNote, mình sẽ gợi ý thay vì giải hộ nhé: bạn hãy xem lại ý chính đầu tiên trong tài liệu *${notebookTitle}*, theo bạn yếu tố nào đang tác động trực tiếp đến vấn đề này? *(Nhập Gemini API Key ở nút Cài đặt để Lumi trò chuyện sâu hơn theo đúng từng trang tài liệu của bạn!)*`,
    citation: "Chế độ Socratic Demo",
    aiMode: "demo",
  };
}
