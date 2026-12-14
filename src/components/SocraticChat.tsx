"use client";

import React, { useRef, useState } from "react";
import { Send, Lightbulb, ShieldCheck, Loader2 } from "lucide-react";
import { renderInlineBold } from "@/lib/format-inline";
import { ChatMessage, StudyNotebook } from "@/types/luminote";
import { uid } from "@/lib/utils";

interface SocraticChatProps {
  notebook: StudyNotebook;
  customApiKey: string;
  onUpdateChat: (history: ChatMessage[]) => void;
}

const STARTER_PROMPTS = [
  "Giải thích dễ hiểu hơn ý chính bài này?",
  "Đố mình 1 câu tình huống thực tế đi Lumi!",
  "Mình thử giảng lại bài (Feynman), Lumi kiểm tra nhé",
];

export function SocraticChat({
  notebook,
  customApiKey,
  onUpdateChat,
}: SocraticChatProps) {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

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

    setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 60);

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
          userMessage: trimmed,
        }),
      });
      const data = await res.json();

      const lumiMsg: ChatMessage = {
        id: uid("msg_l"),
        role: "lumi",
        content: data.reply || "Mình chưa nhận được phản hồi, bạn thử hỏi lại nhé!",
        citation: data.citation,
        timestamp: new Date().toISOString(),
      };
      onUpdateChat([...nextHistory, lumiMsg]);
    } catch {
      const errMsg: ChatMessage = {
        id: uid("msg_err"),
        role: "lumi",
        content: "Kết nối tới Lumi tạm gián đoạn. Bạn thử gửi lại câu hỏi nhé!",
        timestamp: new Date().toISOString(),
      };
      onUpdateChat([...nextHistory, errMsg]);
    } finally {
      setLoading(false);
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 60);
    }
  };

  return (
    <div className="lumi-card flex flex-col h-[580px] overflow-hidden">
      {/* Header */}
      <div
        className="px-4 py-3.5 border-b flex items-center justify-between"
        style={{
          backgroundColor: "var(--lumi-card-muted)",
          borderColor: "var(--lumi-border)",
        }}
      >
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-xl bg-[#F4F0FF] text-[#6C55C7] border border-[#DDD4FA] flex items-center justify-center shadow-2xs">
            <Lightbulb className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-heading text-sm font-bold lumi-heading">
              Lumi AI Tutor (Hỏi đáp theo tài liệu)
            </h3>
            <p className="text-[11px] lumi-muted">
              Ưu tiên nội dung tài liệu gốc • Gợi mở tư duy Socratic
            </p>
          </div>
        </div>
        <span className="badge-enrichment inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold">
          <ShieldCheck className="h-3.5 w-3.5" />
          Socratic
        </span>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {notebook.chatHistory.map((msg) => {
          const isUser = msg.role === "user";
          return (
            <div
              key={msg.id}
              className={`flex ${isUser ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  isUser
                    ? "bg-[#6C55C7] text-white rounded-br-md shadow-xs"
                    : "lumi-surface-muted border rounded-bl-md"
                }`}
              >
                <p className="whitespace-pre-wrap">
                  {renderInlineBold(msg.content)}
                </p>
                {msg.citation && (
                  <span className="badge-source inline-block mt-2 text-[10px] font-semibold px-2 py-0.5 rounded-full">
                    [{msg.citation}]
                  </span>
                )}
              </div>
            </div>
          );
        })}

        {loading && (
          <div className="flex justify-start">
            <div className="inline-flex items-center gap-2 rounded-2xl rounded-bl-md lumi-surface-muted border px-3.5 py-2.5 text-xs lumi-muted">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[#6C55C7]" />
              Lumi đang đối chiếu tài liệu và suy nghĩ...
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Quick Prompts */}
      <div
        className="px-3 py-2 border-t flex gap-1.5 overflow-x-auto"
        style={{ borderColor: "var(--lumi-border)" }}
      >
        {STARTER_PROMPTS.map((p, i) => (
          <button
            key={i}
            type="button"
            disabled={loading}
            onClick={() => sendMessage(p)}
            className="shrink-0 text-[11px] font-medium px-3 py-1.5 rounded-full lumi-surface-muted border hover:border-[#6C55C7] hover:text-[#6C55C7] transition"
          >
            {p}
          </button>
        ))}
      </div>

      {/* Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage(input);
        }}
        className="p-3 border-t flex items-center gap-2"
        style={{ borderColor: "var(--lumi-border)" }}
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Hỏi Lumi hoặc thử giảng lại ý bạn vừa học..."
          className="flex-1 rounded-xl border px-3.5 py-2 text-sm focus:border-[#6C55C7] focus:outline-none focus:ring-2 focus:ring-[#6C55C7]/20 bg-transparent"
          style={{ borderColor: "var(--lumi-border)" }}
        />
        <button
          type="submit"
          disabled={!input.trim() || loading}
          className="h-10 w-10 rounded-xl bg-[#6C55C7] hover:bg-[#5B44B2] disabled:opacity-40 text-white flex items-center justify-center transition hover:-translate-y-0.5 shrink-0"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
