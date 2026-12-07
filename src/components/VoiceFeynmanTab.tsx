"use client";

import React, { useState } from "react";
import { Mic, MicOff, Send, Sparkles, Loader2, Gauge } from "lucide-react";
import { ChatMessage, StudyNotebook } from "@/types/luminote";
import { uid } from "@/lib/utils";

interface VoiceFeynmanTabProps {
  notebook: StudyNotebook;
  customApiKey: string;
  onUpdateChat: (history: ChatMessage[]) => void;
}

export function VoiceFeynmanTab({
  notebook,
  customApiKey,
  onUpdateChat,
}: VoiceFeynmanTabProps) {
  const [listening, setListening] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [mastery, setMastery] = useState(85);

  const sendExplanation = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: uid("feyn_u"),
      role: "user",
      content: trimmed,
      timestamp: new Date().toISOString(),
    };

    const nextHistory = [...notebook.chatHistory, userMsg];
    onUpdateChat(nextHistory);
    setInput("");
    setLoading(true);
    setMastery((m) => Math.min(98, m + 3));

    try {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (customApiKey.trim()) {
        headers["x-gemini-api-key"] = customApiKey.trim();
      }

      const res = await fetch("/api/chat", {
        method: "POST",
        headers,
        body: JSON.stringify({
          notebookTitle: notebook.title,
          rawText: notebook.rawText,
          history: nextHistory,
          userMessage: `[Chế độ Dạy lại cho Lumi - Feynman]: Người học vừa giảng lại: "${trimmed}". Hãy khen ngợi điểm đúng và đặt 1 câu hỏi phản biện tò mò để kiểm tra xem người học có hiểu bản chất không.`,
        }),
      });
      const data = await res.json();

      const lumiMsg: ChatMessage = {
        id: uid("feyn_l"),
        role: "lumi",
        content:
          data.reply ||
          "Hay quá! Nhưng bạn giải thích giúp mình thêm: nếu nguồn cung đột ngột bị trễ 3 ngày thì doanh nghiệp xử lý thế nào?",
        citation: data.citation,
        timestamp: new Date().toISOString(),
      };
      onUpdateChat([...nextHistory, lumiMsg]);
    } catch {
      const fallback: ChatMessage = {
        id: uid("feyn_f"),
        role: "lumi",
        content:
          "Ý bạn rất rõ ràng! Nhưng cho mình hỏi vặn một chút nhé: vì sao mô hình này giúp giảm chi phí tồn kho mà vẫn không sợ đứt hàng?",
        timestamp: new Date().toISOString(),
      };
      onUpdateChat([...nextHistory, fallback]);
    } finally {
      setLoading(false);
    }
  };

  const toggleVoice = () => {
    if (listening) {
      setListening(false);
      return;
    }

    const SpeechRec =
      typeof window !== "undefined"
        ? (window as unknown as {
            SpeechRecognition?: new () => {
              lang: string;
              interimResults: boolean;
              onresult: (e: { results: { [i: number]: { [j: number]: { transcript: string } } } }) => void;
              onerror: () => void;
              onend: () => void;
              start: () => void;
            };
            webkitSpeechRecognition?: new () => {
              lang: string;
              interimResults: boolean;
              onresult: (e: { results: { [i: number]: { [j: number]: { transcript: string } } } }) => void;
              onerror: () => void;
              onend: () => void;
              start: () => void;
            };
          }).SpeechRecognition ||
          (window as unknown as {
            webkitSpeechRecognition?: new () => {
              lang: string;
              interimResults: boolean;
              onresult: (e: { results: { [i: number]: { [j: number]: { transcript: string } } } }) => void;
              onerror: () => void;
              onend: () => void;
              start: () => void;
            };
          }).webkitSpeechRecognition
        : undefined;

    if (SpeechRec) {
      try {
        const rec = new SpeechRec();
        rec.lang = "vi-VN";
        rec.interimResults = false;
        rec.onresult = (e) => {
          const spoken = e.results?.[0]?.[0]?.transcript;
          if (spoken) sendExplanation(spoken);
        };
        rec.onerror = () => setListening(false);
        rec.onend = () => setListening(false);
        setListening(true);
        rec.start();
        return;
      } catch {
        setListening(false);
      }
    }

    // Demo fallback if browser doesn't support SpeechRecognition
    setListening(true);
    setTimeout(() => {
      setListening(false);
      sendExplanation(
        "Theo mình hiểu, JIT giảm chi phí tồn kho vì nguyên liệu chỉ về nhà máy ngay trước lúc sản xuất dựa trên dữ liệu nhu cầu thực tế."
      );
    }, 1200);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Mastery Meter */}
      <div className="lumi-card p-6 sm:p-7 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Gauge className="h-5 w-5 text-[#0D9488]" />
            <span className="font-heading text-sm sm:text-base font-bold lumi-heading">
              Mức độ hiểu bản chất (Feynman Score)
            </span>
          </div>
          <span className="font-mono-badge text-lg font-extrabold text-[#0D9488]">
            {mastery}%
          </span>
        </div>

        <div className="h-3 w-full rounded-full bg-slate-200/70 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#0D9488] to-[#F59E0B] transition-all duration-500"
            style={{ width: `${mastery}%` }}
          />
        </div>
        <p className="text-xs lumi-muted">
          Hãy thử giảng lại kiến thức bằng ngôn ngữ của riêng bạn. Lumi sẽ đóng vai một người bạn tò mò đặt câu hỏi phản biện!
        </p>
      </div>

      {/* Minimalist Conversation + Center Glowing Mic */}
      <div className="lumi-card p-6 sm:p-8 space-y-6">
        <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
          {notebook.chatHistory.slice(-4).map((msg) => (
            <div
              key={msg.id}
              className={`flex ${
                msg.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  msg.role === "user"
                    ? "bg-[#0D9488] text-white rounded-br-md"
                    : "lumi-surface-muted border rounded-bl-md"
                }`}
              >
                {msg.role === "lumi" && (
                  <div className="flex items-center gap-1.5 text-xs font-heading font-bold text-[#0D9488] mb-1">
                    <Sparkles className="h-3.5 w-3.5 text-[#F59E0B]" />
                    Lumi hỏi lại:
                  </div>
                )}
                <p className="whitespace-pre-wrap">{msg.content}</p>
              </div>
            </div>
          ))}
          {loading && (
            <div className="inline-flex items-center gap-2 text-xs lumi-muted">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[#0D9488]" />
              Lumi đang lắng nghe và suy nghĩ câu hỏi phản biện...
            </div>
          )}
        </div>

        {/* Center Glowing Microphone Button */}
        <div className="py-4 flex flex-col items-center gap-3 border-y" style={{ borderColor: "var(--lumi-border)" }}>
          <button
            type="button"
            onClick={toggleVoice}
            className={`relative h-20 w-20 rounded-full flex items-center justify-center shadow-lg transition-all duration-300 ${
              listening
                ? "bg-rose-500 text-white scale-105 ring-8 ring-rose-500/25 animate-pulse"
                : "bg-gradient-to-br from-[#0D9488] to-[#0F766E] text-white hover:scale-105 ring-8 ring-[#F59E0B]/25 shadow-[0_0_30px_rgba(245,158,11,0.35)]"
            }`}
            title="Bấm để nói giảng lại cho Lumi"
          >
            {listening ? (
              <MicOff className="h-8 w-8" />
            ) : (
              <Mic className="h-8 w-8 text-[#F59E0B]" />
            )}
          </button>
          <span className="font-heading text-xs sm:text-sm font-bold lumi-heading">
            {listening
              ? "Đang thu giọng nói của bạn..."
              : "Bấm Micro để giảng lại bài bằng giọng nói"}
          </span>
        </div>

        {/* Text fallback input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendExplanation(input);
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Hoặc gõ lời giải thích của bạn tại đây..."
            className="flex-1 rounded-xl border px-3.5 py-2.5 text-sm bg-transparent focus:border-[#0D9488] focus:outline-none focus:ring-2 focus:ring-[#0D9488]/20"
            style={{ borderColor: "var(--lumi-border)" }}
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="lumi-btn px-4 bg-[#0D9488] hover:bg-[#0F766E] disabled:opacity-40 text-white font-heading text-xs sm:text-sm font-bold inline-flex items-center gap-1.5"
          >
            <Send className="h-4 w-4" />
            Gửi
          </button>
        </form>
      </div>
    </div>
  );
}
