"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Play,
  Pause,
  Mic,
  Volume2,
  RotateCcw,
  Radio,
  Sparkles,
  Download,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { StudyNotebook } from "@/types/luminote";
import { LumiShorts } from "@/components/LumiShorts";

interface ShortsPodcastTabProps {
  notebook: StudyNotebook;
  customApiKey?: string;
}

interface TranscriptLine {
  speaker: "Khánh Nhi" | "Hoàng Nam";
  text: string;
}

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function ShortsPodcastTab({
  notebook,
  customApiKey,
}: ShortsPodcastTabProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const defaultTranscript: TranscriptLine[] = useMemo(() => {
    const s1 = notebook.outline.sections[0];
    const s2 = notebook.outline.sections[1];
    const enrich = notebook.outline.sections.find(
      (s) => s.sourceType === "enrichment"
    );

    return [
      {
        speaker: "Khánh Nhi",
        text: `Chào mừng các bạn đến với LumiCast! Hôm nay tụi mình cùng ôn nhanh bài "${notebook.title}" nha Hoàng Nam.`,
      },
      {
        speaker: "Hoàng Nam",
        text: `Chào Khánh Nhi! Nghe tên chủ đề thấy hơi nhiều chữ đúng không, nhưng cốt lõi rất gọn: ${notebook.outline.summary}`,
      },
      {
        speaker: "Khánh Nhi",
        text: s1
          ? `À đúng rồi! Phần đầu tiên mình cần nắm chắc là "${s1.heading}": ${s1.content}`
          : "Điểm quan trọng nhất là hiểu bản chất thay vì học thuộc lòng.",
      },
      {
        speaker: "Hoàng Nam",
        text: s2
          ? `Chuẩn luôn, còn phần "${s2.heading}" cũng rất hay ra trong đề thi: ${s2.content}`
          : "Hãy liên kết các ý chính lại thành sơ đồ tư duy để nhớ lâu hơn.",
      },
      {
        speaker: "Khánh Nhi",
        text: enrich
          ? `Và đây là ví dụ thực tế ở Việt Nam cực dễ nhớ: ${enrich.content}`
          : "Bấm nút Tạo Podcast AI ở trên để nghe 2 MC đọc tự nhiên bằng giọng Google Gemini Neural nhé!",
      },
    ];
  }, [notebook]);

  const [transcript, setTranscript] = useState<TranscriptLine[]>(defaultTranscript);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const [readyNotice, setReadyNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<1 | 1.25 | 1.5>(1);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  // Reset when notebook changes
  useEffect(() => {
    setTranscript(defaultTranscript);
    setAudioUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    setPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setError(null);
  }, [defaultTranscript]);

  // Cleanup object URL on unmount
  useEffect(() => {
    return () => {
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  // Sync playbackRate with HTML5 audio
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = speed;
    }
  }, [speed]);

  const generateNaturalPodcast = async () => {
    setGenerating(true);
    setError(null);
    setReadyNotice(null);
    try {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (customApiKey?.trim()) {
        headers["x-gemini-api-key"] = customApiKey.trim();
      }

      const res = await fetch("/api/podcast", {
        method: "POST",
        headers,
        body: JSON.stringify({
          title: notebook.title,
          summary: notebook.outline.summary,
          sections: notebook.outline.sections,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Không thể tạo âm thanh Podcast.");
      }

      if (Array.isArray(data.script) && data.script.length > 0) {
        setTranscript(data.script);
      }

      const binary = atob(data.audioBase64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      const blob = new Blob([bytes], { type: data.mimeType || "audio/wav" });
      const url = URL.createObjectURL(blob);

      setAudioUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return url;
      });
      setCurrentTime(0);

      // Thử tự động phát; nếu trình duyệt chặn Autoplay thì hiện thông báo rõ ràng để bấm Phát ngay
      setTimeout(() => {
        const el = audioRef.current;
        if (!el) return;
        el.src = url;
        el.load();
        el.playbackRate = speed;
        el.play()
          .then(() => {
            setPlaying(true);
            setReadyNotice(null);
          })
          .catch(() => {
            setPlaying(false);
            setReadyNotice(
              "Đã thu âm xong Podcast 2 MC! Bấm nút 'Phát ngay' bên dưới (hoặc thanh loa) để nghe nhé."
            );
          });
      }, 150);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Đã xảy ra lỗi khi tạo Podcast.");
    } finally {
      setGenerating(false);
    }
  };

  const togglePlay = () => {
    if (!audioUrl) {
      generateNaturalPodcast();
      return;
    }
    const el = audioRef.current;
    if (!el) return;
    setReadyNotice(null);
    if (playing) {
      el.pause();
      setPlaying(false);
    } else {
      el.playbackRate = speed;
      el.play()
        .then(() => setPlaying(true))
        .catch(() => {
          setError("Trình duyệt đang chặn phát âm thanh. Hãy bấm trực tiếp vào nút Play trên thanh loa bên dưới.");
        });
    }
  };

  const cycleSpeed = () => {
    setSpeed((s) => (s === 1 ? 1.25 : s === 1.25 ? 1.5 : 1));
  };

  // Calculate active transcript line proportionally to real audio progress
  const activeLine = useMemo(() => {
    if (duration <= 0 || transcript.length === 0) return 0;
    const totalChars = transcript.reduce((s, t) => s + t.text.length, 0) || 1;
    const targetChar = (currentTime / duration) * totalChars;
    let acc = 0;
    for (let i = 0; i < transcript.length; i++) {
      acc += transcript[i].text.length;
      if (targetChar <= acc) return i;
    }
    return transcript.length - 1;
  }, [currentTime, duration, transcript]);

  const seekToLine = (idx: number) => {
    const el = audioRef.current;
    if (!el || duration <= 0) return;
    const totalChars = transcript.reduce((s, t) => s + t.text.length, 0) || 1;
    const charsBefore = transcript
      .slice(0, idx)
      .reduce((s, t) => s + t.text.length, 0);
    el.currentTime = (charsBefore / totalChars) * duration;
    setCurrentTime(el.currentTime);
    if (!playing) {
      el.play().then(() => setPlaying(true)).catch(() => {});
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
      {/* LEFT: LumiShorts Vertical Feed */}
      <div className="lg:col-span-5">
        <LumiShorts notebook={notebook} />
      </div>

      {/* RIGHT: Real Gemini Neural 2-MC Vietnamese Podcast Studio */}
      <div className="lg:col-span-7 lumi-card overflow-hidden">
        {/* Studio Player Header */}
        <div className="p-6 sm:p-7 bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#0F766E] text-white space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center">
                <Radio className="h-5 w-5 text-[#F59E0B]" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-heading text-base font-bold">
                    Podcast 2 MC — LumiCast
                  </h3>
                  <span className="font-mono-badge text-[10px] font-semibold px-2 py-0.5 rounded-full bg-teal-400/20 text-teal-200 border border-teal-300/25">
                    Gemini Neural Voice
                  </span>
                </div>
                <p className="text-xs text-slate-300 mt-0.5">
                  Khánh Nhi (Nữ) &amp; Hoàng Nam (Nam) • Đối thoại tự nhiên có cảm xúc
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={cycleSpeed}
                className="font-mono-badge px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold transition"
                title="Đổi tốc độ phát"
              >
                {speed}x
              </button>

              {audioUrl && (
                <a
                  href={audioUrl}
                  download={`LumiCast_${notebook.id}.wav`}
                  className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition"
                  title="Tải file âm thanh (.wav)"
                >
                  <Download className="h-4 w-4" />
                </a>
              )}
            </div>
          </div>

          {/* Animated Studio Waveform */}
          <div className="h-14 rounded-xl bg-black/20 border border-white/10 px-4 flex items-center justify-center gap-1.5">
            {Array.from({ length: 32 }).map((_, i) => {
              const seed = 20 + ((i * 23 + (playing ? Math.floor(currentTime * 5) * 7 : 0)) % 68);
              return (
                <div
                  key={i}
                  className={`w-1 rounded-full transition-all duration-200 ${
                    playing ? "bg-[#F59E0B]" : "bg-teal-200/35"
                  }`}
                  style={{
                    height: playing ? `${seed}%` : `${Math.max(16, seed * 0.4)}%`,
                  }}
                />
              );
            })}
          </div>

          {/* Real Seekable Progress Bar */}
          <div className="space-y-1.5">
            <input
              type="range"
              min={0}
              max={duration || 100}
              step={0.1}
              value={currentTime}
              disabled={!audioUrl}
              onChange={(e) => {
                const val = Number(e.target.value);
                setCurrentTime(val);
                if (audioRef.current) audioRef.current.currentTime = val;
              }}
              className="w-full accent-[#F59E0B] cursor-pointer disabled:opacity-40"
            />
            <div className="flex items-center justify-between font-mono-badge text-[11px] text-slate-300">
              <span>{formatTime(currentTime)}</span>
              <span>{audioUrl ? formatTime(duration) : "Chưa tạo âm thanh"}</span>
            </div>
          </div>

          {/* Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={togglePlay}
                disabled={generating}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0D9488] hover:bg-[#14B8A6] disabled:opacity-60 text-white font-heading text-xs sm:text-sm font-bold shadow-sm transition"
              >
                {generating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Đang thu âm 2 MC (10–15s)...
                  </>
                ) : !audioUrl ? (
                  <>
                    <Sparkles className="h-4 w-4 text-[#F59E0B]" />
                    Tạo &amp; Nghe Podcast AI
                  </>
                ) : playing ? (
                  <>
                    <Pause className="h-4 w-4 fill-current" />
                    Tạm dừng
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4 fill-current" />
                    Phát tiếp
                  </>
                )}
              </button>

              {audioUrl && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      if (audioRef.current) {
                        audioRef.current.currentTime = 0;
                        setCurrentTime(0);
                      }
                    }}
                    className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition"
                    title="Nghe lại từ đầu"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={generateNaturalPodcast}
                    disabled={generating}
                    className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-heading font-semibold text-slate-200 transition"
                  >
                    Tạo bản mới
                  </button>
                </>
              )}
            </div>

            <span className="font-mono-badge text-xs text-slate-300 flex items-center gap-1.5">
              <Volume2 className="h-3.5 w-3.5 text-teal-300" />
              {audioUrl ? "Audio WAV 24kHz" : "2 giọng Neural thật"}
            </span>
          </div>

          {/* Real Native Audio Bar (Always visible once generated so user can play/adjust volume reliably on any browser) */}
          <audio
            ref={audioRef}
            src={audioUrl || undefined}
            controls={Boolean(audioUrl)}
            onPlay={() => {
              setPlaying(true);
              setReadyNotice(null);
            }}
            onPause={() => setPlaying(false)}
            onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
            onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
            onEnded={() => setPlaying(false)}
            className={audioUrl ? "w-full h-10 rounded-lg" : "hidden"}
          />

          {readyNotice && (
            <div className="rounded-xl bg-amber-400/20 border border-amber-300/40 p-3 text-xs font-semibold text-amber-100">
              {readyNotice}
            </div>
          )}

          {error && (
            <div className="flex items-start gap-2 rounded-xl bg-rose-500/20 border border-rose-300/40 p-3 text-xs text-rose-100">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Synchronized Conversational Transcript */}
        <div className="p-6 space-y-3 max-h-[380px] overflow-y-auto">
          <div className="flex items-center justify-between">
            <span className="font-heading text-xs font-bold uppercase tracking-wider lumi-muted flex items-center gap-1.5">
              <Mic className="h-3.5 w-3.5 text-[#0D9488]" />
              Kịch bản đối thoại 2 MC (bấm vào câu để tua)
            </span>
          </div>

          {transcript.map((line, idx) => {
            const isCurrent = Boolean(audioUrl) && idx === activeLine;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => seekToLine(idx)}
                className={`w-full text-left p-4 rounded-xl border text-xs sm:text-sm leading-relaxed transition-all ${
                  isCurrent
                    ? "border-[#0D9488] bg-[#ECFDF5]/80 text-[#0F172A] shadow-2xs"
                    : "lumi-surface-muted border opacity-85 hover:opacity-100 hover:border-[#0D9488]/40"
                }`}
              >
                <span
                  className={`font-heading font-bold mr-2 ${
                    line.speaker === "Khánh Nhi"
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
