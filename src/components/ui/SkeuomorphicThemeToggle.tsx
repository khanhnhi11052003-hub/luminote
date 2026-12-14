"use client";

import React from "react";
import dynamic from "next/dynamic";
import "@designcodeio/threeui/style.css";
import { Moon, Sun } from "lucide-react";
import { ThemeMode } from "@/types/luminote";

const SkeuomorphicToggleCollection = dynamic(
  async () => {
    const mod = await import(
      "@designcodeio/threeui/components/SkeuomorphicToggleCollection"
    );
    return mod.SkeuomorphicToggleCollection;
  },
  {
    ssr: false,
    loading: () => (
      <div className="h-9 w-16 rounded-full bg-[#F4F0FF] border border-[#DDD4FA] animate-pulse" />
    ),
  }
);

export function Scene() {
  return (
    <div className="shader-frame h-12 w-24 overflow-hidden rounded-full">
      <SkeuomorphicToggleCollection
        variant="shader"
        mode="auto"
        speed={1.0}
        size={1.0}
        opacity={1.0}
        hue={0}
        saturation={1.0}
        brightness={1.0}
      />
    </div>
  );
}

interface SkeuomorphicThemeToggleProps {
  theme: ThemeMode;
  onToggle: () => void;
}

export function SkeuomorphicThemeToggle({
  theme,
  onToggle,
}: SkeuomorphicThemeToggleProps) {
  return (
    <div
      title={
        theme === "dark"
          ? "Đang bật Chế độ Tối • Bấm để chuyển Sáng"
          : "Đang bật Chế độ Sáng • Bấm để chuyển Tối"
      }
      className="relative inline-flex items-center"
    >
      <div className="lumi-shader-toggle hidden sm:block h-9 w-[76px] rounded-full overflow-hidden border border-[#E6E2F2] shadow-2xs">
        <SkeuomorphicToggleCollection
          variant="shader"
          mode={theme === "dark" ? "dark" : "light"}
          defaultOn={theme === "dark"}
          label={theme === "dark" ? "Chế độ Tối" : "Chế độ Sáng"}
          speed={1.0}
          size={2.1}
          opacity={1.0}
          hue={0}
          saturation={1.0}
          brightness={1.0}
          onChange={(on) => {
            if ((on && theme !== "dark") || (!on && theme !== "light")) {
              onToggle();
            }
          }}
        />
      </div>

      {/* Compact mobile fallback button */}
      <button
        type="button"
        onClick={onToggle}
        aria-label="Chuyển chế độ Sáng / Tối"
        className="sm:hidden p-2 rounded-xl border hover:border-[#6C55C7] transition"
        style={{
          backgroundColor: "var(--lumi-card)",
          borderColor: "var(--lumi-border)",
          color: "var(--lumi-text)",
        }}
      >
        {theme === "dark" ? (
          <Sun className="h-4 w-4 text-[#E6A23C]" />
        ) : (
          <Moon className="h-4 w-4 text-[#585472]" />
        )}
      </button>
    </div>
  );
}
