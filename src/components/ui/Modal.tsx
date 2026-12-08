"use client";

import React, { useEffect } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  maxWidthClass?: string;
  disableClose?: boolean;
  footer?: React.ReactNode;
  children: React.ReactNode;
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  icon,
  maxWidthClass = "max-w-xl",
  disableClose = false,
  footer,
  children,
}: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !disableClose) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, onClose, disableClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="lumi-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#25233A]/50 backdrop-blur-xs p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget && !disableClose) {
          onClose();
        }
      }}
    >
      <div
        className={cn(
          "w-full rounded-2xl bg-white text-[#25233A] shadow-2xl border border-[#E6E2F2] overflow-hidden max-h-[92vh] flex flex-col lumi-subtab-panel",
          maxWidthClass
        )}
      >
        <div className="flex items-center justify-between gap-3 px-6 py-4 border-b border-[#E6E2F2] bg-[#FAF9FE] shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            {icon && (
              <div className="h-10 w-10 rounded-xl bg-[#F4F0FF] text-[#6C55C7] border border-[#DDD4FA] flex items-center justify-center shrink-0">
                {icon}
              </div>
            )}
            <div className="min-w-0">
              <h2
                id="lumi-modal-title"
                className="font-heading text-base font-extrabold text-[#25233A] truncate"
              >
                {title}
              </h2>
              {subtitle && (
                <p className="text-xs text-[#6E6A89] truncate mt-0.5">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={disableClose}
            aria-label="Đóng hộp thoại"
            className="p-1.5 rounded-lg text-[#7C7896] hover:text-[#25233A] hover:bg-[#F4F0FF] disabled:opacity-40 transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex-1">{children}</div>

        {footer && (
          <div className="px-6 py-4 border-t border-[#E6E2F2] bg-[#FAF9FE] shrink-0">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
