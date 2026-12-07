"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Play,
  Pause,
  Mic,
  Volume2,
  RotateCcw,
  Radio,
} from "lucide-react";
import { StudyNotebook } from "@/types/luminote";
import { LumiShorts } from "@/components/LumiShorts";

interface ShortsPodcastTabProps {
  notebook: StudyNotebook;
}

interface TranscriptLine {
  speaker: "Minh Anh" | "Hoàng Nam";
  text: string;
}

export function ShortsPodcastTab({ notebook }: ShortsPodcastTabProps) {
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<1 | 1.5>(1);
  const [activeLine, setActiveLine] = useState(0);

  const transcript: TranscriptLine[] = useMemo(() => {
    const s1 = notebook.outline.sections[0];
    const s2 = notebook.outline.sections[1];
    const s3 = notebook.outline.sections[2];
    const enrich = notebook.outline.sections.find(
      (s) => s.sourceType === "enrichment"
    );

    return [
      {
        speaker: "Minh Anh",
        text: `Chào mừng các bạn quay lại với LumiCast! Hôm nay tụi mình cùng bóc tách môn "${notebook.title}" nhé Hoàng Nam.`,
      },
      {
        speaker: "Hoàng Nam",
        text: `Nghe tên môn thấy hơi nhiều lý thuyết đúng không? Nhưng thật ra cốt lõi gói gọn ở đây nè: ${notebook.outline.summary}`,
      },
      {
        speaker: "Minh Anh",
        text: s1
          ? `Chuẩn luôn! Đầu tiên phải nhắc tới "${s1.heading}": ${s1.content}`
          : "Điểm đầu tiên là nắm chắc dòng chảy thông tin theo thời gian thực.",
      },
      {
        speaker: "Hoàng Nam",
        text: s2
          ? `Và đây mới là chỗ hay ra thi nè Minh Anh: "${s2.heading}". ${s2.content}`
          : "Các doanh nghiệp thường mất tiền oan vì thiếu minh bạch dữ liệu giữa các khâu.",
      },
      {
        speaker: "Minh Anh",
        text: s3
          ? `Còn giải pháp tối ưu chi phí thì sao? "${s3.heading}": ${s3.content}`
          : "Áp dụng tinh gọn đúng lúc giúp giảm mạnh chi phí lưu kho.",
      },
      {
        speaker: "Hoàng Nam",
        text: enrich
          ? `Thú vị nhất là ví dụ thực tế tại Việt Nam: ${enrich.content}`
          : "Hãy ôn lại ngay bằng thẻ LumiShorts bên cạnh để nhớ lâu hơn nhé!",
      },
    ];
  }, [notebook]);

  useEffect(() => {
    if (!playing) return;

    // Speak active line in Vietnamese if browser supports SpeechSynthesis
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(transcript[activeLine].text);
      utter.lang = "vi-VN";
      utter.rate = speed;
      window.speechSynthesis.speak(utter);
    }

    const intervalMs = speed === 1.5 ? 3600 : 5200;
    const timer = setInterval(() => {
      setActiveLine((prev) => {
        if (prev >= transcript.length - 1) {
          setPlaying(false);
          return 0;
        }
        return prev + 1;
      });
    }, intervalMs);

    return () => {
      clearInterval(timer);
    };
  }, [playing, speed, activeLine, transcript]);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const togglePlay = () => {
    if (playing) {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      setPlaying(false);
    } else {
      setPlaying(true);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
      {/* LEFT: LumiShorts Vertical Phone Mockup */}
      <div className="lg:col-span-6">
        <LumiShorts notebook={notebook} />
      </div>

      {/* RIGHT: Podcast 2 MC tiếng Việt (Audio Overview) */}
      <div className="lg:col-span-6 lumi-card overflow-hidden">
        <div className="p-6 sm:p-7 bg-gradient-to-br from-[#1E3A5F] via-[#163252] to-[#0F766E] text-white space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="h-10 w-10 rounded-xl bg-[#F59E0B] text-[#1E3A5F] flex items-center justify-center">
                <Radio className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-heading text-base font-extrabold">
                  Podcast 2 MC Tiếng Việt
                </h3>
                <p className="text-xs text-teal-100">
                  Minh Anh &amp; Hoàng Nam • Audio Overview
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSpeed((s) => (s === 1 ? 1.5 : 1))}
              className="font-mono-badge px-3 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-bold transition"
            >
              {speed}x
            </button>
          </div>

          {/* Animated Sound Waveform */}
          <div className="h-14 rounded-xl bg-white/10 border border-white/15 px-4 flex items-center justify-center gap-1.5">
            {Array.from({ length: 24 }).map((_, i) => {
              const baseH = 22 + ((i * 19) % 58);
              return (
                <div
                  key={i}
                  className={`w-1.5 rounded-full transition-all duration-300 ${
                    playing ? "bg-[#F59E0B] animate-pulse" : "bg-teal-200/50"
                  }`}
                  style={{
                    height: playing ? `${Math.max(20, (baseH + activeLine * 13) % 85)}%` : `${baseH * 0.45}%`,
                  }}
                />
              );
            })}
          </div>

          {/* Controls */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={togglePlay}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#F59E0B] hover:bg-[#D97706] text-[#1E3A5F] font-heading text-xs sm:text-sm font-extrabold shadow-sm transition"
              >
                {playing ? (
                  <>
                    <Pause className="h-4 w-4 fill-current" />
                    Tạm dừng
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4 fill-current" />
                    Nghe Podcast
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setPlaying(false);
                  setActiveLine(0);
                  if (typeof window !== "undefined" && "speechSynthesis" in window) {
                    window.speechSynthesis.cancel();
                  }
                }}
                className="p-2 rounded-xl bg-white/12 hover:bg-white/20 text-white"
                title="Phát lại từ đầu"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>

            <span className="font-mono-badge text-xs text-teal-100 flex items-center gap-1">
              <Volume2 className="h-3.5 w-3.5" />
              Đoạn {activeLine + 1}/{transcript.length}
            </span>
          </div>
        </div>

        {/* Live Synchronized Transcript */}
        <div className="p-6 space-y-3 max-h-[360px] overflow-y-auto">
          <div className="font-heading text-xs font-bold uppercase tracking-wider lumi-muted flex items-center gap-1.5">
            <Mic className="h-3.5 w-3.5 text-[#0D9488]" />
            Bản Transcript chạy theo giọng nói
          </div>

          {transcript.map((line, idx) => {
            const isCurrent = idx === activeLine;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => setActiveLine(idx)}
                className={`w-full text-left p-4 rounded-xl border text-xs sm:text-sm transition-all ${
                  isCurrent
                    ? "border-[#0D9488] bg-[#ECFDF5] text-[#064E3B] shadow-xs"
                    : "lumi-surface-muted border opacity-75 hover:opacity-100"
                }`}
              >
                <span
                  className={`font-heading font-bold mr-1.5 ${
                    line.speaker === "Minh Anh"
                      ? "text-[#0D9488]"
                      : "text-[#1D4ED8]"
                  }`}
                >
                  {line.speaker}:
                </span>
                <span>{line.text}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
