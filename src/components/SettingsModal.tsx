"use client";

import React, { useState } from "react";
import {
  KeyRound,
  X,
  CheckCircle2,
  Info,
  ExternalLink,
  Loader2,
  AlertCircle,
  Sparkles,
} from "lucide-react";

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  serverHasKey: boolean;
  customApiKey: string;
  onSaveApiKey: (key: string) => void;
}

export function SettingsModal({
  open,
  onClose,
  serverHasKey,
  customApiKey,
  onSaveApiKey,
}: SettingsModalProps) {
  const [draft, setDraft] = useState(customApiKey);
  const [saved, setSaved] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  if (!open) return null;

  const handleTestKey = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const res = await fetch("/api/status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ apiKey: draft.trim() }),
      });
      const data = await res.json();
      setTestResult({
        ok: Boolean(data.ok),
        message: data.message || "Đã kiểm tra kết nối.",
      });
    } catch {
      setTestResult({
        ok: false,
        message: "Không thể kết nối tới máy chủ để kiểm tra key.",
      });
    } finally {
      setTesting(false);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveApiKey(draft);
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      onClose();
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E3A5F]/55 backdrop-blur-sm p-4">
      <div className="w-full max-w-md rounded-2xl bg-white text-[#1E293B] shadow-2xl border border-[#E2E8F0] overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#E2E8F0]">
          <div className="flex items-center gap-2.5">
            <KeyRound className="h-5 w-5 text-[#0D9488]" />
            <h2 className="font-heading text-base font-extrabold text-[#1E3A5F]">
              Kết nối Google Gemini API
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="p-5 space-y-4">
          <div
            className={`flex items-start gap-2.5 p-3.5 rounded-xl text-xs border ${
              serverHasKey || customApiKey
                ? "bg-[#ECFDF5] border-[#A7F3D0] text-[#047857]"
                : "bg-amber-50 border-amber-200 text-amber-900"
            }`}
          >
            {serverHasKey || customApiKey ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-[#0D9488]" />
            ) : (
              <Info className="h-4 w-4 shrink-0 mt-0.5 text-[#F59E0B]" />
            )}
            <div>
              {serverHasKey ? (
                <p>
                  Máy chủ đã cấu hình sẵn{" "}
                  <strong className="font-mono-badge">GEMINI_API_KEY</strong>{" "}
                  (mọi người truy cập đều dùng được ngay!). Bạn cũng có thể nhập key riêng bên dưới nếu muốn dùng hạn mức cá nhân.
                </p>
              ) : customApiKey ? (
                <p>Đang kích hoạt Gemini AI bằng API Key lưu trên trình duyệt của bạn.</p>
              ) : (
                <p>
                  Chưa có Gemini API Key — LumiNote đang chạy ở{" "}
                  <strong>Chế độ Bản mẫu thông minh</strong>. Lấy key miễn phí ở link dưới và dán vào để bật AI thật!
                </p>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="font-heading text-xs font-bold text-[#1E3A5F]">
                Gemini API Key
              </label>
              <a
                href="https://aistudio.google.com/apikey"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-heading font-bold text-[#0D9488] hover:underline"
              >
                <span>Lấy Key miễn phí (AI Studio)</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
            <input
              type="password"
              value={draft}
              onChange={(e) => {
                setDraft(e.target.value);
                setTestResult(null);
              }}
              placeholder="AIzaSy... hoặc AQ.Ab8..."
              className="font-mono-badge w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#0D9488] focus:outline-none focus:ring-2 focus:ring-[#0D9488]/20"
            />
            <p className="text-[11px] text-[#64748B]">
              Key chỉ lưu cục bộ trên trình duyệt của riêng bạn, không chia sẻ cho người dùng khác.
            </p>
          </div>

          {testResult && (
            <div
              className={`flex items-start gap-2 p-3 rounded-xl text-xs border ${
                testResult.ok
                  ? "bg-[#ECFDF5] border-[#A7F3D0] text-[#047857]"
                  : "bg-rose-50 border-rose-200 text-rose-700"
              }`}
            >
              {testResult.ok ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-[#0D9488]" />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-rose-600" />
              )}
              <span>{testResult.message}</span>
            </div>
          )}

          <div className="flex items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={handleTestKey}
              disabled={testing}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#0D9488] text-[#0D9488] hover:bg-[#ECFDF5] font-heading text-xs font-bold transition"
            >
              {testing ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Sparkles className="h-3.5 w-3.5" />
              )}
              Kiểm tra kết nối
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 rounded-xl text-sm font-heading font-semibold text-slate-600 hover:bg-slate-100"
              >
                Đóng
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white font-heading text-sm font-bold transition hover:-translate-y-0.5"
              >
                {saved ? "Đã lưu!" : "Lưu kết nối"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
