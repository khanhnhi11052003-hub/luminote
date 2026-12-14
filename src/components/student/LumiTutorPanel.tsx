"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  BookOpen,
  FileText,
  Lightbulb,
  Loader2,
  MessageSquarePlus,
  Send,
  ShieldCheck,
} from "lucide-react";
import { renderInlineBold } from "@/lib/format-inline";
import { ChatMessage, StudyNotebook } from "@/types/luminote";
import { ErrorState } from "@/components/ui/FeedbackStates";
import { uid } from "@/lib/utils";

interface LumiTutorPanelProps {
  notebook: StudyNotebook;
  customApiKey: string;
  initialPrompt?: string | null;
  onClearInitialPrompt?: () => void;
  onUpdateChat: (history: ChatMessage[]) => void;
  onRecordSession?: () => void;
}

const QUICK_QUESTIONS = [
  "Tóm tắt 3 luận điểm quan trọng nhất trong tài liệu kèm số trang?",
  "Giải thích dễ hiểu khái niệm cốt lõi nhất của bài này?",
  "Đặt cho mình 1 câu hỏi tình huống vận dụng từ tài liệu này!",
];

export function LumiTutorPanel({
  notebook,
  customApiKey,
  initialPrompt,
  onClearInitialPrompt,
  onUpdateChat,
  onRecordSession,
}: LumiTutorPanelProps) {
  const [input, setInput] = useState(initialPrompt || "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastQuery, setLastQuery] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (initialPrompt) {
      setInput(initialPrompt);
      onClearInitialPrompt?.();
    }
  }, [initialPrompt, onClearInitialPrompt]);

  const sourcePassages = useMemo(() => {
    const parts = notebook.rawText
      .split(/\n(?=\[(?:Trang|Slide|Đoạn|\d{2}:)|===\s*\[Nguồn)/i)
      .map((p) => p.trim())
      .filter(Boolean);
    if (parts.length > 1) return parts;
    return notebook.rawText
      .split(/\n\n+/)
      .map((p) => p.trim())
      .filter(Boolean);
  }, [notebook.rawText]);

  const sendMessage = async (rawTextQuery: string) => {
    const trimmed = rawTextQuery.trim();
    if (!trimmed || loading) return;

    setError(null);
    setLastQuery(trimmed);

    const userMsg: ChatMessage = {
      id: uid("msg_u"),
      role: "user",
      content: trimmed,
      timestamp: new Date().toISOString(),
    };

    const nextHistory = [...notebook.chatHistory, userMsg];
    onUpdateChat(nextHistory);
    setInput("");
    setLoading(true);
    setTimeout(
      () => bottomRef.current?.scrollIntoView({ behavior: "smooth" }),
      50
    );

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
          sourceName: notebook.sourceName,
          rawText: notebook.rawText,
          history: nextHistory,
          userMessage: trimmed,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Lumi AI Tutor chưa thể phản hồi.");
      }

      const lumiMsg: ChatMessage = {
        id: uid("msg_l"),
        role: "lumi",
        content: data.reply,
        citation: data.citation,
        insufficientSource: Boolean(data.insufficientSource),
        timestamp: new Date().toISOString(),
      };
      onUpdateChat([...nextHistory, lumiMsg]);
      onRecordSession?.();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Không thể kết nối tới Lumi AI Tutor. Vui lòng bấm Thử lại."
      );
    } finally {
      setLoading(false);
      setTimeout(
        () => bottomRef.current?.scrollIntoView({ behavior: "smooth" }),
        60
      );
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* LEFT: INTERACTIVE SOURCE DOCUMENT ("SELECT AND ASK") */}
      <div className="lg:col-span-5 lumi-card overflow-hidden flex flex-col max-h-[660px]">
        <div className="px-5 py-4 border-b border-[#E6E2F2] bg-[#FAF9FE] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <FileText className="h-4 w-4 text-[#6C55C7] shrink-0" />
            <span className="font-heading text-xs sm:text-sm font-bold text-[#25233A] truncate">
              {notebook.sourceName}
            </span>
          </div>
          <span className="font-mono-badge text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-[#F4F0FF] text-[#6C55C7] shrink-0">
            Chọn đoạn để hỏi
          </span>
        </div>

        <div className="p-4 space-y-3 overflow-y-auto flex-1">
          {sourcePassages.map((passage, idx) => (
            <div
              key={idx}
              className="group rounded-xl border border-[#E6E2F2] bg-[#FAF9FE] hover:border-[#6C55C7]/50 p-3.5 space-y-2 transition"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="badge-source text-[10px] font-bold px-2 py-0.5 rounded-full">
                  Đoạn nguồn #{idx + 1}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setInput(
                      `Giải thích rõ hơn đoạn này trong tài liệu: "${passage.slice(0, 220)}..."`
                    )
                  }
                  className="inline-flex items-center gap-1 text-[11px] font-heading font-bold text-[#6C55C7] hover:underline"
                >
                  <MessageSquarePlus className="h-3.5 w-3.5" />
                  <span>Chọn &amp; Hỏi Lumi</span>
                </button>
              </div>
              <p className="text-xs text-[#25233A] leading-relaxed whitespace-pre-wrap">
                {passage}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* RIGHT: SOURCE-GROUNDED LUMI AI TUTOR CHATBOT */}
      <div className="lg:col-span-7 lumi-card flex flex-col h-[660px] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E6E2F2] bg-[#FAF9FE] flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-[#6C55C7] text-white flex items-center justify-center shadow-2xs">
              <Lightbulb className="h-4 w-4" />
            </div>
            <div>
              <h3 className="font-heading text-sm font-bold text-[#25233A]">
                Lumi AI Tutor — Hỏi đáp bám sát tài liệu
              </h3>
              <p className="text-[11px] text-[#6E6A89]">
                Trích dẫn nguồn chính xác • Thông báo rõ khi tài liệu không đủ thông tin
              </p>
            </div>
          </div>
          <span className="badge-source inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold">
            <ShieldCheck className="h-3.5 w-3.5" />
            RAG Grounded
          </span>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3.5">
          {notebook.chatHistory.map((msg) => {
            const isUser = msg.role === "user";
            return (
              <div
                key={msg.id}
                className={`flex ${isUser ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed space-y-2 ${
                    isUser
                      ? "bg-[#6C55C7] text-white rounded-br-md shadow-xs"
                      : "bg-[#FAF9FE] border border-[#E6E2F2] text-[#25233A] rounded-bl-md"
                  }`}
                >
                  {!isUser && msg.insufficientSource && (
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#FDF6EC] border border-[#F5DAB1] text-[#B8771D] text-[11px] font-heading font-bold">
                      <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                      <span>Tài liệu hiện tại không đủ thông tin trực tiếp</span>
                    </div>
                  )}

                  <p className="whitespace-pre-wrap">
                    {renderInlineBold(msg.content)}
                  </p>

                  {!isUser && msg.citation && (
                    <div className="pt-1">
                      <span
                        className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2.5 py-0.5 rounded-full ${
                          msg.insufficientSource
                            ? "bg-[#FDF6EC] text-[#B8771D] border border-[#F5DAB1]"
                            : "badge-source"
                        }`}
                      >
                        <BookOpen className="h-3 w-3" />
                        <span>Nguồn: {msg.citation}</span>
                      </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {loading && (
            <div className="flex justify-start">
              <div className="inline-flex items-center gap-2 rounded-2xl rounded-bl-md bg-[#FAF9FE] border border-[#E6E2F2] px-4 py-2.5 text-xs text-[#585472]">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[#6C55C7]" />
                <span>Lumi đang truy xuất các trang liên quan trong tài liệu...</span>
              </div>
            </div>
          )}

          {error && (
            <ErrorState
              title="Lumi AI Tutor tạm gián đoạn"
              message={error}
              onRetry={lastQuery ? () => sendMessage(lastQuery) : undefined}
            />
          )}

          <div ref={bottomRef} />
        </div>

        {/* Starter Prompts */}
        <div className="px-4 py-2 border-t border-[#F1EFFA] flex gap-1.5 overflow-x-auto">
          {QUICK_QUESTIONS.map((q, idx) => (
            <button
              key={idx}
              type="button"
              disabled={loading}
              onClick={() => sendMessage(q)}
              className="shrink-0 text-[11px] font-medium px-3 py-1.5 rounded-full bg-[#FAF9FE] border border-[#E6E2F2] hover:border-[#6C55C7] hover:text-[#6C55C7] transition"
            >
              {q}
            </button>
          ))}
        </div>

        {/* Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="p-3.5 border-t border-[#E6E2F2] flex items-center gap-2 bg-white"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Hỏi bất kỳ nội dung nào trong tài liệu..."
            className="flex-1 rounded-xl border border-[#E6E2F2] px-3.5 py-2.5 text-sm focus:border-[#6C55C7] focus:outline-none focus:ring-2 focus:ring-[#6C55C7]/20"
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="h-10 w-10 rounded-xl bg-[#6C55C7] hover:bg-[#5B44B2] disabled:opacity-45 text-white flex items-center justify-center transition shrink-0"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
