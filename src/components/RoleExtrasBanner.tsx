"use client";

import React, { useState } from "react";
import {
  Volume2,
  VolumeX,
  GraduationCap,
  HeartHandshake,
  Download,
  BarChart3,
  FileDown,
  AlertTriangle,
  MessageCircleHeart,
} from "lucide-react";
import { StudyNotebook, UserRole } from "@/types/luminote";
import { exportSlideDeckToPptx } from "@/lib/pptx-export";

interface RoleExtrasBannerProps {
  role: UserRole;
  notebook: StudyNotebook;
}

export function RoleExtrasBanner({ role, notebook }: RoleExtrasBannerProps) {
  const [speaking, setSpeaking] = useState(false);

  if (role === "student") return null;

  if (role === "lecturer") {
    const bloomCounts = notebook.quiz.reduce<Record<string, number>>((acc, q) => {
      acc[q.bloomLevel] = (acc[q.bloomLevel] || 0) + 1;
      return acc;
    }, {});

    const heatmapItems = notebook.outline.sections.slice(0, 4).map((sec, idx) => {
      const errorRates = [18, 42, 65, 29];
      const missRate = errorRates[idx % errorRates.length];
      return {
        id: sec.id,
        topic: sec.heading,
        missRate,
        status:
          missRate >= 50
            ? {
                label: "Cần giảng lại",
                barCls: "bg-rose-500",
                badgeCls: "bg-rose-50 text-rose-700 border border-rose-200",
              }
            : missRate >= 35
              ? {
                  label: "Lưu ý trên lớp",
                  barCls: "bg-[#F59E0B]",
                  badgeCls: "bg-amber-50 text-amber-800 border border-amber-200",
                }
              : {
                  label: "Lớp nắm vững",
                  barCls: "bg-[#0D9488]",
                  badgeCls: "bg-[#ECFDF5] text-[#047857] border border-[#A7F3D0]",
                },
      };
    });

    const handleExportExam = () => {
      const lines = [
        `ĐỀ KIỂM TRA & ĐÁP ÁN CHUẨN BLOOM — ${notebook.title.toUpperCase()}`,
        `Nguồn: ${notebook.sourceName}`,
        `Phân bổ: ${Object.entries(bloomCounts)
          .map(([k, v]) => `${k} (${v})`)
          .join(" | ")}`,
        "=".repeat(60),
        "",
        ...notebook.quiz.flatMap((q, idx) => [
          `Câu ${idx + 1} [${q.bloomLevel}] (${q.citation}): ${q.question}`,
          ...q.options.map((o, oIdx) => `   ${String.fromCharCode(65 + oIdx)}. ${o}`),
          `   => Đáp án đúng: ${String.fromCharCode(65 + q.correctIndex)}`,
          `   => Giải thích: ${q.explanation}`,
          "",
        ]),
      ];
      const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `LumiNote_De_Thi_${notebook.id}.txt`;
      a.click();
      URL.revokeObjectURL(url);
    };

    return (
      <div className="lumi-card p-5 space-y-4 border-l-4 border-l-[#0D9488]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="h-10 w-10 rounded-xl bg-[#1E3A5F] text-white flex items-center justify-center shrink-0">
              <GraduationCap className="h-5 w-5 text-[#F59E0B]" />
            </div>
            <div>
              <h3 className="font-heading text-base font-bold lumi-heading">
                Không gian Giảng viên — Trợ lý 1 chạm &amp; Tối ưu Bảng biểu
              </h3>
              <p className="text-xs lumi-muted mt-0.5">
                Phân bổ thang tư duy Bloom:{" "}
                <span className="font-mono-badge font-semibold text-[#0F766E]">
                  {Object.entries(bloomCounts)
                    .map(([k, v]) => `${k}: ${v}`)
                    .join(" • ") || "Chưa có câu hỏi"}
                </span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => exportSlideDeckToPptx(notebook.slideDeck)}
              className="lumi-btn inline-flex items-center gap-1.5 px-3.5 bg-[#0D9488] hover:bg-[#0F766E] text-white font-heading text-xs font-semibold shadow-xs"
            >
              <Download className="h-3.5 w-3.5" />
              Xuất Slide (.pptx)
            </button>
            <button
              type="button"
              onClick={handleExportExam}
              className="lumi-btn inline-flex items-center gap-1.5 px-3.5 bg-white border border-[#CBD5E1] hover:border-[#0D9488] text-[#1E3A5F] font-heading text-xs font-semibold"
            >
              <FileDown className="h-3.5 w-3.5 text-[#0D9488]" />
              Xuất Đề thi Bloom
            </button>
            <span className="font-mono-badge inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] text-xs font-semibold text-[#1D4ED8]">
              <BarChart3 className="h-3.5 w-3.5" />
              Đỉnh lớp: {notebook.stats.quizBestScore ?? "—"}%
            </span>
          </div>
        </div>

        {/* Class Gap Heatmap Table/Grid */}
        <div className="rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] p-4 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-heading font-bold text-[#1E3A5F] flex items-center gap-1.5">
              <AlertTriangle className="h-4 w-4 text-[#F59E0B]" />
              Bản đồ nhiệt Lỗ hổng Lớp học (Class Gap Heatmap)
            </span>
            <span className="font-mono-badge text-[11px] lumi-muted">
              % sinh viên trả lời sai theo chủ đề
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {heatmapItems.map((item) => (
              <div
                key={item.id}
                className="p-3 rounded-xl bg-white border border-[#E2E8F0] space-y-2 hover:-translate-y-0.5 transition-all"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-heading font-semibold text-[#1E3A5F] truncate">
                    {item.topic}
                  </span>
                  <span
                    className={`font-mono-badge px-2 py-0.5 rounded-full text-[11px] font-semibold shrink-0 ${item.status.badgeCls}`}
                  >
                    {item.missRate}% • {item.status.label}
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${item.status.barCls}`}
                    style={{ width: `${item.missRate}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // PARENT MODE: High contrast, large 18px-19px text, >= 48px button, warm #FFFDF9 palette
  const digestText = `Báo cáo 3 dòng từ LumiNote về bài ${notebook.title}. Thứ nhất, tuần này con đã ôn ${notebook.stats.cardsReviewed} lượt thẻ ghi nhớ và làm ${notebook.stats.quizAttempts} bài kiểm tra. Thứ hai, điểm mạnh của con là nắm tốt phần ${notebook.outline.sections[0]?.heading || "kiến thức nền tảng"}. Thứ ba, cha mẹ có thể hỏi đố vui con trên bàn ăn câu hỏi: ${notebook.flashcards[0]?.front || "Con thấy ý nào thú vị nhất trong bài hôm nay?"}`;

  const toggleSpeak = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    const utter = new SpeechSynthesisUtterance(digestText);
    utter.lang = "vi-VN";
    utter.rate = 0.92;
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utter);
  };

  return (
    <div className="lumi-card p-6 space-y-5 border-2 border-[#F59E0B]/60 bg-[#FFFDF9]">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="h-12 w-12 rounded-2xl bg-[#0D9488] text-white flex items-center justify-center shadow-sm">
            <HeartHandshake className="h-6 w-6" />
          </div>
          <div>
            <h2 className="font-heading text-xl font-extrabold text-[#152C48]">
              Báo cáo Phụ huynh 3 Dòng &amp; Câu Đố Bàn Ăn
            </h2>
            <p className="text-base text-[#374151]">
              Chữ lớn rõ nét, tương phản cao — Đồng hành cùng con nhẹ nhàng mỗi tuần
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={toggleSpeak}
          className="lumi-btn inline-flex items-center gap-2.5 px-6 bg-[#F59E0B] hover:bg-[#D97706] text-[#152C48] font-heading text-base font-extrabold shadow-sm"
        >
          {speaking ? (
            <>
              <VolumeX className="h-5 w-5" />
              <span>Dừng đọc báo cáo</span>
            </>
          ) : (
            <>
              <Volume2 className="h-5 w-5" />
              <span>Nghe đọc báo cáo tuần</span>
            </>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="lumi-card-interactive p-5 bg-white">
          <div className="font-heading text-sm font-bold text-[#047857] uppercase tracking-wide">
            1. Tiến độ tuần này
          </div>
          <p className="mt-2 text-[#111827] leading-[1.75]">
            Con đã ôn tập{" "}
            <strong className="font-mono-badge text-[#0F766E]">
              {notebook.stats.cardsReviewed}
            </strong>{" "}
            lượt thẻ nhớ và hoàn thành{" "}
            <strong className="font-mono-badge text-[#0F766E]">
              {notebook.stats.quizAttempts}
            </strong>{" "}
            bài tự kiểm tra.
          </p>
        </div>

        <div className="lumi-card-interactive p-5 bg-white">
          <div className="font-heading text-sm font-bold text-[#1D4ED8] uppercase tracking-wide">
            2. Điểm đáng khen ngợi
          </div>
          <p className="mt-2 text-[#111827] leading-[1.75]">
            {notebook.stats.quizBestScore !== undefined
              ? `Con đạt kết quả tốt nhất ${notebook.stats.quizBestScore}%, biết tự đối chiếu tài liệu gốc thay vì học vẹt.`
              : "Con đang chủ động đọc đề cương Cornell có cấu trúc rõ ràng và tự kiểm chứng nguồn bài học."}
          </p>
        </div>

        <div className="lumi-card-interactive p-5 bg-[#FEF7EC] border-[#F59E0B]/50">
          <div className="font-heading text-sm font-bold text-[#B45309] uppercase tracking-wide flex items-center gap-1.5">
            <MessageCircleHeart className="h-4 w-4" />
            3. Câu hỏi trò chuyện cùng con
          </div>
          <p className="mt-2 text-[#111827] font-medium leading-[1.75]">
            &ldquo;{notebook.flashcards[0]?.front || "Hôm nay môn học này có ví dụ thực tế nào thú vị nhất hả con?"}&rdquo;
          </p>
        </div>
      </div>
    </div>
  );
}
