"use client";

import React, { useEffect, useState } from "react";
import {
  KeyRound,
  CheckCircle2,
  Info,
  ExternalLink,
  AlertCircle,
  Sparkles,
} from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";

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
  const { notify } = useToast();
  const [draft, setDraft] = useState(customApiKey);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  useEffect(() => {
    setDraft(customApiKey);
  }, [customApiKey, open]);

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
      const ok = Boolean(data.ok);
      setTestResult({
        ok,
        message: data.message || "Đã kiểm tra kết nối.",
      });
      notify({
        type: ok ? "success" : "error",
        title: ok ? "Kết nối Gemini AI thành công" : "Kiểm tra API Key thất bại",
        description: data.message,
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
    notify({
      type: "success",
      title: draft.trim()
        ? "Đã lưu Gemini API Key cá nhân"
        : "Đã chuyển về sử dụng cấu hình mặc định của máy chủ",
    });
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Kết nối Google Gemini AI"
      subtitle="Quản lý khóa kết nối xử lý tài liệu & đối thoại AI"
      icon={<KeyRound className="h-5 w-5" />}
      maxWidthClass="max-w-md"
    >
      <form onSubmit={handleSave} className="space-y-4">
        <div
          className={`flex items-start gap-2.5 p-3.5 rounded-xl text-xs border ${
            serverHasKey || customApiKey
              ? "bg-[#EAF7F2] border-[#B8E6D4] text-[#1A5E45]"
              : "bg-[#FDF6EC] border-[#F5DAB1] text-[#7D4F12]"
          }`}
        >
          {serverHasKey || customApiKey ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-[#299B72]" />
          ) : (
            <Info className="h-4 w-4 shrink-0 mt-0.5 text-[#E6A23C]" />
          )}
          <div>
            {serverHasKey ? (
              <p>
                Máy chủ đã cấu hình sẵn{" "}
                <strong className="font-mono-badge">GEMINI_API_KEY</strong> an toàn ở Backend. Bạn có thể dùng ngay hoặc nhập thêm khóa cá nhân bên dưới nếu muốn dùng hạn mức riêng.
              </p>
            ) : customApiKey ? (
              <p>Đang kích hoạt Gemini AI bằng khóa cá nhân lưu trên trình duyệt của bạn.</p>
            ) : (
              <p>
                Máy chủ chưa gắn khóa mặc định. Vui lòng dán Gemini API Key từ Google AI Studio bên dưới để kích hoạt xử lý tài liệu AI thực tế.
              </p>
            )}
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="font-heading text-xs font-semibold text-[#25233A]">
              Gemini API Key cá nhân (tuỳ chọn)
            </span>
            <a
              href="https://aistudio.google.com/apikey"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-heading font-semibold text-[#6C55C7] hover:underline"
            >
              <span>Lấy Key từ AI Studio</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
          <Input
            type="password"
            value={draft}
            onChange={(e) => {
              setDraft(e.target.value);
              setTestResult(null);
            }}
            placeholder="AIzaSy... hoặc để trống dùng khóa máy chủ"
            className="font-mono-badge"
            helperText="Khóa cá nhân chỉ lưu cục bộ trên trình duyệt của bạn, không lộ cho người dùng khác."
          />
        </div>

        {testResult && (
          <div
            className={`flex items-start gap-2 p-3 rounded-xl text-xs border ${
              testResult.ok
                ? "bg-[#EAF7F2] border-[#B8E6D4] text-[#1A5E45]"
                : "bg-[#FDF0F2] border-[#F6C5CE] text-[#8E2034]"
            }`}
          >
            {testResult.ok ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-[#299B72]" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-[#DC4C64]" />
            )}
            <span>{testResult.message}</span>
          </div>
        )}

        <div className="flex items-center justify-between gap-2 pt-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            loading={testing}
            onClick={handleTestKey}
            leftIcon={<Sparkles className="h-3.5 w-3.5" />}
          >
            Kiểm tra kết nối
          </Button>

          <div className="flex items-center gap-2">
            <Button type="button" variant="ghost" size="sm" onClick={onClose}>
              Đóng
            </Button>
            <Button type="submit" variant="primary" size="sm">
              Lưu cấu hình
            </Button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
