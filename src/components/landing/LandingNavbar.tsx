"use client";

import React from "react";
import { ArrowRight, Sparkles } from "lucide-react";
import { UserRole } from "@/types/luminote";
import { Button } from "@/components/ui/Button";

const ROLES: { id: UserRole; label: string }[] = [
  { id: "student", label: "Sinh viên" },
  { id: "lecturer", label: "Giảng viên" },
  { id: "parent", label: "Phụ huynh" },
];

interface LandingNavbarProps {
  role: UserRole;
  onRoleChange: (role: UserRole) => void;
  onGoToRole: (role: UserRole) => void;
}

export function LandingNavbar({
  role,
  onRoleChange,
  onGoToRole,
}: LandingNavbarProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-[#E6E2F2] bg-white/92 backdrop-blur-md">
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
          <a href="#roles" className="whitespace-nowrap hover:text-[#6C55C7] transition">
            Ba phân hệ
          </a>
          <a href="#features" className="whitespace-nowrap hover:text-[#6C55C7] transition">
            Chức năng AI
          </a>
          <a href="#workflow" className="whitespace-nowrap hover:text-[#6C55C7] transition">
            Quy trình 8 bước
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

        <div className="flex items-center gap-2.5 shrink-0">
          <div className="hidden md:flex items-center gap-0.5 p-1 rounded-xl bg-[#F4F0FF] border border-[#DDD4FA]">
            {ROLES.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => onRoleChange(r.id)}
                className={`whitespace-nowrap px-3 py-1 rounded-lg font-heading text-xs font-semibold transition ${
                  role === r.id
                    ? "bg-white text-[#6C55C7] shadow-2xs"
                    : "text-[#6E6A89] hover:text-[#25233A]"
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>

          <Button
            variant="primary"
            size="md"
            onClick={() => onGoToRole(role)}
            rightIcon={<ArrowRight className="h-4 w-4" />}
          >
            Vào không gian học
          </Button>
        </div>
      </div>
    </header>
  );
}
