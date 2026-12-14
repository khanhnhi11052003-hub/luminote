"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { UserRole } from "@/types/luminote";
import { saveRole } from "@/lib/storage";

const SUBSYSTEM_LINKS: { id: UserRole; label: string; href: string }[] = [
  { id: "student", label: "Sinh viên", href: "/student" },
  { id: "lecturer", label: "Giảng viên", href: "/lecturer" },
  { id: "parent", label: "Phụ huynh", href: "/parent" },
];

export function LandingNavbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-[#E6E2F2] bg-white/95 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <a href="#top" className="flex items-center gap-2.5 shrink-0 group">
          <div className="h-9 w-9 rounded-xl bg-[#6C55C7] flex items-center justify-center shadow-xs group-hover:bg-[#5B44B2] transition">
            <Sparkles className="h-4 w-4 text-white" />
          </div>
          <div className="leading-tight">
            <span className="font-heading text-lg font-extrabold tracking-[-0.02em] text-[#25233A] block whitespace-nowrap">
              LumiNote
            </span>
            <span className="hidden sm:block text-[10px] font-medium text-[#7C7896]">
              Thắp sáng tri thức
            </span>
          </div>
        </a>

        <nav className="hidden lg:flex items-center gap-6 text-sm font-heading font-semibold text-[#585472]">
          <a href="#features" className="whitespace-nowrap hover:text-[#6C55C7] transition">
            Tính năng AI
          </a>
          <a href="#workflow" className="whitespace-nowrap hover:text-[#6C55C7] transition">
            Quy trình
          </a>
          <a href="#testimonials" className="whitespace-nowrap hover:text-[#6C55C7] transition">
            Đánh giá
          </a>
          <a href="#pricing" className="whitespace-nowrap hover:text-[#6C55C7] transition">
            Bảng giá
          </a>
          <a href="#faq" className="whitespace-nowrap hover:text-[#6C55C7] transition">
            FAQ
          </a>
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden md:flex items-center gap-1 p-1 rounded-xl bg-[#F4F0FF] border border-[#DDD4FA]">
            {SUBSYSTEM_LINKS.map((item) => (
              <Link
                key={item.id}
                href={item.href}
                onClick={() => saveRole(item.id)}
                className="whitespace-nowrap px-3 py-1.5 rounded-lg font-heading text-xs font-semibold text-[#585472] hover:bg-white hover:text-[#6C55C7] hover:shadow-2xs transition"
              >
                {item.label}
              </Link>
            ))}
          </div>

          <Link
            href="/student"
            onClick={() => saveRole("student")}
            className="whitespace-nowrap inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#6C55C7] hover:bg-[#5B44B2] text-white font-heading text-xs sm:text-sm font-semibold shadow-xs transition"
          >
            <span>Bắt đầu ngay</span>
            <ArrowRight className="h-4 w-4 shrink-0" />
          </Link>
        </div>
      </div>
    </header>
  );
}
