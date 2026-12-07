"use client";

import React, { useEffect, useState } from "react";
import {
  MessageCircle,
  Globe,
  MoonStar,
  Heart,
  Shield,
  ChevronDown,
  ChevronUp,
  Copy,
  Check,
  Sparkles,
} from "lucide-react";

interface CoStudyCard {
  id: string;
  topic: string;
  question: string;
  easyAnswer: string;
}

const CO_STUDY_CARDS: CoStudyCard[] = [
  {
    id: "cs_1",
    topic: "Xác suất đời thường",
    question:
      "Con ơi, nếu bố tung một đồng xu 5 lần liên tiếp đều ra mặt Ngửa, thì lần thứ 6 khả năng ra mặt Sấp có cao hơn không?",
    easyAnswer:
      "Giải thích vui cho con: Vẫn là 50–50 như nhau thôi! Đồng xu không có trí nhớ đâu, mỗi lần tung là một lần mới hoàn toàn, nên xác suất không bị ảnh hưởng bởi các lần trước.",
  },
  {
    id: "cs_2",
    topic: "Hình học quanh ta",
    question:
      "Đố con vì sao nắp cống ngoài đường người ta hay làm hình tròn mà ít làm hình vuông?",
    easyAnswer:
      "Giải thích dễ nhớ: Vì hình tròn có chiều rộng mọi hướng bằng nhau nên nắp cống không bao giờ bị rơi lọt xuống hố. Còn hình vuông thì đường chéo dài hơn cạnh nên nghiêng một chút là tụt xuống ngay!",
  },
  {
    id: "cs_3",
    topic: "Tiếng Anh giao tiếp",
    question:
      "Nếu hôm nay con muốn khen món mẹ nấu ngon tuyệt bằng tiếng Anh tự nhiên như người bản xứ, con sẽ nói câu nào?",
    easyAnswer:
      "Gợi ý vui: Thay vì chỉ nói 'Delicious', con có thể nói 'This is amazing!' hoặc 'You nailed it!' (Mẹ làm chuẩn không cần chỉnh!).",
  },
  {
    id: "cs_4",
    topic: "Thói quen thông minh",
    question:
      "Theo con, học dồn 3 tiếng sát ngày thi hay mỗi ngày ôn 20 phút với thẻ nhớ giúp mình nhớ lâu hơn?",
    easyAnswer:
      "Gợi ý: Ôn đều 20 phút mỗi ngày giúp não bộ có thời gian 'xây đường mòn trí nhớ' bền vững, lại không bị mệt hay mất ngủ trước ngày thi.",
  },
];

const STUDY_HOURS_DATA = [
  { day: "T2", hours: 1.5, late: false, timeLabel: "20:00 – 21:30" },
  { day: "T3", hours: 1.8, late: false, timeLabel: "19:45 – 21:35" },
  { day: "T4", hours: 1.2, late: false, timeLabel: "20:15 – 21:25" },
  { day: "T5", hours: 2.0, late: false, timeLabel: "19:30 – 21:30" },
  { day: "T6", hours: 2.4, late: true, timeLabel: "21:00 – 23:20" },
  { day: "T7", hours: 1.0, late: false, timeLabel: "09:30 – 10:30" },
  { day: "CN", hours: 0.5, late: false, timeLabel: "10:00 – 10:30" },
];

export function ParentWorkspace() {
  const [viewMode, setViewMode] = useState<"web" | "zalo">("web");
  const [speaking, setSpeaking] = useState(false);
  const [openAnswers, setOpenAnswers] = useState<Record<string, boolean>>({});
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [ageGroup, setAgeGroup] = useState<"k12" | "university">("k12");

  const fullAudioSummary =
    "Chào anh chị, tuần này bé Minh Anh đã rất cố gắng! Một là, con đã hoàn thành 4 bộ đề cương và 85 thẻ nhớ môn Toán, Tiếng Anh. Hai là, điểm sáng tuần này là con kiên trì học đều đặn 5 ngày liên tiếp và tiến bộ rõ ở phần Hình học. Ba là, phần Xác suất cơ bản con còn hay nhầm công thức, nhưng anh chị yên tâm, Lumi đã xếp lịch ôn lại nhẹ nhàng cho con vào thứ tư tuần tới.";

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const toggleSpeak = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    const utter = new SpeechSynthesisUtterance(fullAudioSummary);
    utter.lang = "vi-VN";
    utter.rate = 0.92;
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utter);
  };

  const handleCopyPraise = (text: string, idx: number) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 1600);
  };

  return (
    <div
      className="max-w-5xl mx-auto space-y-9 text-[18px] leading-[1.75] text-[#0F172A]"
      style={{ backgroundColor: "#FFFDF9" }}
    >
      {/* ===================================================================
          1. THẺ BÁO CÁO TUẦN "3 DÒNG" (WEB + ZALO OA PREVIEW)
         =================================================================== */}
      <section className="rounded-3xl bg-white border-2 border-[#E6DEC8] p-7 sm:p-10 shadow-sm space-y-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#0F172A] leading-snug">
            Chào anh/chị, tuần này bé Minh Anh đã rất cố gắng!
          </h2>

          {/* Switch Web vs Zalo OA Preview */}
          <div className="flex items-center gap-1.5 p-1.5 rounded-2xl bg-[#FEF7EC] border border-[#E6DEC8]">
            <button
              type="button"
              onClick={() => setViewMode("web")}
              className={`min-h-[48px] px-4 rounded-xl font-heading text-base font-bold inline-flex items-center gap-2 transition ${
                viewMode === "web"
                  ? "bg-[#0D9488] text-white shadow-xs"
                  : "text-[#374151] hover:text-[#0F172A]"
              }`}
            >
              <Globe className="h-5 w-5" />
              Bản Web
            </button>
            <button
              type="button"
              onClick={() => setViewMode("zalo")}
              className={`min-h-[48px] px-4 rounded-xl font-heading text-base font-bold inline-flex items-center gap-2 transition ${
                viewMode === "zalo"
                  ? "bg-[#0068FF] text-white shadow-xs"
                  : "text-[#374151] hover:text-[#0F172A]"
              }`}
            >
              <MessageCircle className="h-5 w-5" />
              Xem mẫu Zalo OA
            </button>
          </div>
        </div>

        {/* Prominent Audio Player Button */}
        <button
          type="button"
          onClick={toggleSpeak}
          className="w-full min-h-[58px] px-6 py-3.5 rounded-2xl bg-[#0D9488] hover:bg-[#0F766E] text-white font-heading text-lg sm:text-xl font-bold flex items-center justify-center gap-2.5 shadow-md hover:-translate-y-0.5 transition-all"
        >
          {speaking ? (
            <span>⏹️ Dừng đọc tóm tắt tuần này</span>
          ) : (
            <span>🔊 Nghe Lumi đọc tóm tắt tuần này (1 phút 20 giây)</span>
          )}
        </button>

        <div key={viewMode} className="lumi-subtab-panel">
          {viewMode === "web" ? (
            <div className="space-y-4">
              <div className="rounded-2xl bg-[#ECFDF5] border border-[#A7F3D0] p-6">
                <p className="text-[18px] sm:text-[19px] text-[#0F172A]">
                  <strong className="font-heading">✅ Đã hoàn thành:</strong> 4 bộ đề cương &amp; 85 thẻ nhớ môn Toán, Tiếng Anh.
                </p>
              </div>

              <div className="rounded-2xl bg-[#FEF7EC] border border-[#FDE68A] p-6">
                <p className="text-[18px] sm:text-[19px] text-[#0F172A]">
                  <strong className="font-heading">⭐ Điểm sáng tuần này:</strong> Kiên trì học đều đặn 5 ngày liên tiếp, tiến bộ rõ ở phần Hình học.
                </p>
              </div>

              <div className="rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE] p-6">
                <p className="text-[18px] sm:text-[19px] text-[#0F172A]">
                  <strong className="font-heading">🌱 Cần ôn thêm nhẹ nhàng:</strong> Phần &ldquo;Xác suất cơ bản&rdquo; còn hay nhầm công thức (Lumi đã xếp lịch ôn lại vào thứ 4).
                </p>
              </div>
            </div>
          ) : (
            /* Zalo OA Message Preview Mockup */
            <div className="max-w-md mx-auto rounded-3xl border-4 border-slate-800 bg-[#E5EFFF] p-5 shadow-lg space-y-3.5">
              <div className="flex items-center justify-between pb-2.5 border-b border-blue-200">
                <div className="flex items-center gap-2.5">
                  <div className="h-9 w-9 rounded-full bg-[#0D9488] text-white flex items-center justify-center font-heading font-bold text-sm">
                    LN
                  </div>
                  <div>
                    <div className="font-heading text-base font-bold text-[#0F172A]">
                      LumiNote Official Account
                    </div>
                    <div className="text-xs text-[#0068FF] font-semibold">
                      Zalo OA • Gửi tối Chủ nhật 20:00
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-white p-5 shadow-xs space-y-3 text-[16px] leading-relaxed text-[#0F172A]">
                <p className="font-heading font-bold text-[#0D9488]">
                  Chào anh/chị, tuần này bé Minh Anh đã rất cố gắng!
                </p>
                <p>✅ <strong>Đã hoàn thành:</strong> 4 bộ đề cương &amp; 85 thẻ nhớ môn Toán, Tiếng Anh.</p>
                <p>⭐ <strong>Điểm sáng:</strong> Học đều 5 ngày liên tiếp, tiến bộ rõ phần Hình học.</p>
                <p>🌱 <strong>Ôn nhẹ:</strong> Xác suất cơ bản (Lumi đã xếp lịch ôn thứ 4).</p>
                <div className="pt-2 border-t border-slate-100 text-center">
                  <span className="inline-block w-full py-2.5 rounded-xl bg-[#0068FF] text-white font-heading text-sm font-bold">
                    Nghe bản đọc giọng nói (1p20s)
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ===================================================================
          2. CẨM NANG "CHA MẸ ĐỐ VUI CÙNG CON TRÊN BÀN ĂN" (CO-STUDY CARDS)
         =================================================================== */}
      <section className="space-y-4">
        <div>
          <h2 className="font-heading text-2xl font-extrabold text-[#0F172A]">
            🍽️ Cẩm nang &ldquo;Cha mẹ đố vui cùng con trên bàn ăn&rdquo;
          </h2>
          <p className="text-[18px] text-[#374151]">
            Những câu hỏi gần gũi để cha mẹ trò chuyện vui vẻ cùng con mà không cần nhớ lại công thức cũ
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {CO_STUDY_CARDS.map((card) => {
            const isOpen = Boolean(openAnswers[card.id]);
            return (
              <div
                key={card.id}
                className="rounded-3xl bg-white border-2 border-[#E6DEC8] p-7 sm:p-8 flex flex-col justify-between gap-6 shadow-xs hover:-translate-y-0.5 transition-all"
              >
                <div className="space-y-2.5">
                  <span className="inline-block px-3.5 py-1 rounded-full bg-[#FEF7EC] border border-[#F59E0B]/40 font-heading text-sm font-bold text-[#B45309]">
                    {card.topic}
                  </span>
                  <p className="font-heading text-[19px] font-bold text-[#0F172A] leading-relaxed">
                    &ldquo;{card.question}&rdquo;
                  </p>
                </div>

                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={() =>
                      setOpenAnswers((prev) => ({
                        ...prev,
                        [card.id]: !prev[card.id],
                      }))
                    }
                    className="w-full min-h-[52px] px-4 py-3 rounded-2xl bg-[#F59E0B] hover:bg-[#D97706] text-[#0F172A] font-heading text-base font-extrabold flex items-center justify-center gap-2 transition"
                  >
                    <span>
                      {isOpen
                        ? "Ẩn đáp án gợi ý"
                        : "Xem đáp án gợi ý để giải thích cho con"}
                    </span>
                    {isOpen ? (
                      <ChevronUp className="h-5 w-5" />
                    ) : (
                      <ChevronDown className="h-5 w-5" />
                    )}
                  </button>

                  {isOpen && (
                    <div className="rounded-2xl bg-[#ECFDF5] border border-[#A7F3D0] p-4 text-[18px] text-[#0F172A] leading-[1.7]">
                      {card.easyAnswer}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ===================================================================
          3. SỨC KHỎE HỌC TẬP & GỢI Ý ĐỘNG VIÊN + QUYỀN RIÊNG TƯ
         =================================================================== */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* Study Hours Chart */}
        <div className="lg:col-span-7 rounded-3xl bg-white border-2 border-[#E6DEC8] p-7 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-heading text-xl font-extrabold text-[#0F172A]">
              ⏰ Sức khỏe giờ học tuần này
            </h3>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-[#92400E] font-heading text-sm font-bold">
              <MoonStar className="h-4 w-4" />
              Lưu ý nhẹ: Thứ 6 học đến 23:20
            </span>
          </div>

          <div className="grid grid-cols-7 gap-2 items-end h-44 pt-4">
            {STUDY_HOURS_DATA.map((d) => {
              const heightPct = Math.max(18, Math.round((d.hours / 2.5) * 100));
              return (
                <div
                  key={d.day}
                  className="flex flex-col items-center justify-end h-full gap-1.5"
                  title={`${d.day}: ${d.timeLabel}`}
                >
                  <span className="font-mono-badge text-sm font-bold text-[#374151]">
                    {d.hours}h
                  </span>
                  <div
                    className={`w-full max-w-[40px] rounded-t-xl transition-all ${
                      d.late ? "bg-[#F59E0B]" : "bg-[#0D9488]"
                    }`}
                    style={{ height: `${heightPct}%` }}
                  />
                  <span
                    className={`font-heading text-base font-bold ${
                      d.late ? "text-[#B45309]" : "text-[#0F172A]"
                    }`}
                  >
                    {d.day}
                  </span>
                </div>
              );
            })}
          </div>

          <p className="text-base text-[#374151] bg-[#FEF7EC] rounded-2xl p-3.5 border border-[#FDE68A]">
            💡 Thứ 6 con học hơi muộn sau 23h. Anh/chị có thể nhắc nhẹ con đi ngủ sớm hơn để giữ sức khỏe nhé.
          </p>
        </div>

        {/* Praise Suggestions */}
        <div className="lg:col-span-5 rounded-3xl bg-white border-2 border-[#E6DEC8] p-7 sm:p-8 space-y-5">
          <h3 className="font-heading text-xl font-extrabold text-[#0F172A] flex items-center gap-2">
            <Heart className="h-6 w-6 text-[#F59E0B] fill-[#F59E0B]" />
            Gợi ý lời khen dành cho con hôm nay
          </h3>

          {[
            "Bố/mẹ rất tự hào vì tuần này con giữ được thói quen tự ôn bài đều 5 ngày liền, không đợi sát ngày thi mới học.",
            "Hôm nay thấy con tiến bộ rõ ở phần Hình học rồi đấy, cố gắng từng chút như vậy là rất tuyệt vời!",
          ].map((praise, idx) => (
            <div
              key={idx}
              className="rounded-2xl bg-[#FFFDF9] border border-[#E6DEC8] p-4 space-y-3"
            >
              <p className="text-[18px] text-[#0F172A] leading-relaxed">
                &ldquo;{praise}&rdquo;
              </p>
              <button
                type="button"
                onClick={() => handleCopyPraise(praise, idx)}
                className="min-h-[48px] w-full rounded-xl bg-[#ECFDF5] hover:bg-[#D1FAE5] text-[#047857] font-heading text-base font-bold inline-flex items-center justify-center gap-2 transition"
              >
                {copiedIdx === idx ? (
                  <>
                    <Check className="h-5 w-5" />
                    Đã chép lời khen
                  </>
                ) : (
                  <>
                    <Copy className="h-5 w-5" />
                    Chép câu khen gửi cho con
                  </>
                )}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* ===================================================================
          4. CHẾ ĐỘ QUYỀN RIÊNG TƯ THEO ĐỘ TUỔI
         =================================================================== */}
      <section className="rounded-3xl bg-white border-2 border-[#E6DEC8] p-7 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Shield className="h-6 w-6 text-[#0D9488]" />
            <h3 className="font-heading text-xl font-extrabold text-[#0F172A]">
              Chế độ Quyền riêng tư theo độ tuổi
            </h3>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setAgeGroup("k12")}
              className={`min-h-[48px] px-4 rounded-xl font-heading text-base font-bold transition ${
                ageGroup === "k12"
                  ? "bg-[#0D9488] text-white"
                  : "bg-[#FEF7EC] text-[#374151] border border-[#E6DEC8]"
              }`}
            >
              Khối Phổ thông (THCS / THPT)
            </button>
            <button
              type="button"
              onClick={() => setAgeGroup("university")}
              className={`min-h-[48px] px-4 rounded-xl font-heading text-base font-bold transition ${
                ageGroup === "university"
                  ? "bg-[#1E3A5F] text-white"
                  : "bg-[#FEF7EC] text-[#374151] border border-[#E6DEC8]"
              }`}
            >
              Khối Đại học (Trên 18 tuổi)
            </button>
          </div>
        </div>

        <div className="rounded-2xl bg-[#F8FAFC] border border-slate-200 p-4 text-[18px] text-[#0F172A]">
          {ageGroup === "k12" ? (
            <p className="flex items-start gap-2.5">
              <Sparkles className="h-6 w-6 text-[#0D9488] shrink-0 mt-1" />
              <span>
                <strong>Chế độ Phổ thông (Đang bật đồng hành):</strong> Tài khoản Phụ huynh được liên kết mặc định để theo dõi tiến độ ôn tập, cảnh báo thức khuya sau 23h và nhận báo cáo 3 dòng mỗi tối Chủ nhật.
              </span>
            </p>
          ) : (
            <p className="flex items-start gap-2.5">
              <Shield className="h-6 w-6 text-[#1E3A5F] shrink-0 mt-1" />
              <span>
                <strong>Chế độ Đại học (Tôn trọng quyền tự chủ):</strong> Với sinh viên trên 18 tuổi, việc chia sẻ tiến độ học tập mặc định <strong>TẮT</strong>. Sinh viên chỉ chia sẻ thành tích hoặc học bổng khi chủ động bật cho phép.
              </span>
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
