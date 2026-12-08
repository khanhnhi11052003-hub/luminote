"use client";

import React from "react";
import { Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helperText?: string;
  error?: string;
  leftAddon?: React.ReactNode;
}

export function Input({
  label,
  helperText,
  error,
  leftAddon,
  className,
  id,
  ...rest
}: InputProps) {
  const inputId = id || rest.name;
  return (
    <div className="space-y-1.5">
      {label && (
        <label
          htmlFor={inputId}
          className="block font-heading text-xs font-semibold text-[#25233A]"
        >
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        {leftAddon && (
          <span className="absolute left-3.5 text-[#7C7896] pointer-events-none">
            {leftAddon}
          </span>
        )}
        <input
          id={inputId}
          className={cn(
            "w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-[#25233A] placeholder:text-[#8E8AA8] transition-all",
            "focus:outline-none focus:ring-2 focus:ring-[#6C55C7]/20 focus:border-[#6C55C7]",
            "disabled:bg-[#F6F4FC] disabled:text-[#8E8AA8] disabled:cursor-not-allowed",
            error
              ? "border-[#DC4C64] focus:border-[#DC4C64] focus:ring-[#DC4C64]/20"
              : "border-[#E6E2F2] hover:border-[#CBC2EC]",
            leftAddon && "pl-10",
            className
          )}
          {...rest}
        />
      </div>
      {error ? (
        <p className="text-xs font-medium text-[#C83750]">{error}</p>
      ) : (
        helperText && <p className="text-xs text-[#7C7896]">{helperText}</p>
      )}
    </div>
  );
}

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  helperText?: string;
  error?: string;
}

export function Textarea({
  label,
  helperText,
  error,
  className,
  id,
  ...rest
}: TextareaProps) {
  const textareaId = id || rest.name;
  return (
    <div className="space-y-1.5">
      {label && (
        <label
          htmlFor={textareaId}
          className="block font-heading text-xs font-semibold text-[#25233A]"
        >
          {label}
        </label>
      )}
      <textarea
        id={textareaId}
        className={cn(
          "w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-[#25233A] placeholder:text-[#8E8AA8] transition-all",
          "focus:outline-none focus:ring-2 focus:ring-[#6C55C7]/20 focus:border-[#6C55C7]",
          "disabled:bg-[#F6F4FC] disabled:text-[#8E8AA8] disabled:cursor-not-allowed",
          error
            ? "border-[#DC4C64] focus:border-[#DC4C64] focus:ring-[#DC4C64]/20"
            : "border-[#E6E2F2] hover:border-[#CBC2EC]",
          className
        )}
        {...rest}
      />
      {error ? (
        <p className="text-xs font-medium text-[#C83750]">{error}</p>
      ) : (
        helperText && <p className="text-xs text-[#7C7896]">{helperText}</p>
      )}
    </div>
  );
}

export interface SearchInputProps {
  value: string;
  onChange: (next: string) => void;
  placeholder?: string;
  className?: string;
}

export function SearchInput({
  value,
  onChange,
  placeholder = "Tìm tài liệu, học phần, câu hỏi...",
  className,
}: SearchInputProps) {
  return (
    <div className={cn("relative flex items-center", className)}>
      <Search className="h-4 w-4 text-[#7C7896] absolute left-3.5 pointer-events-none" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-[#E6E2F2] bg-[#F8F7FC] focus:bg-white pl-9 pr-8 py-2 text-xs sm:text-sm text-[#25233A] placeholder:text-[#8E8AA8] focus:outline-none focus:border-[#6C55C7] focus:ring-2 focus:ring-[#6C55C7]/20 transition-all"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Xóa từ khóa tìm kiếm"
          className="absolute right-2.5 p-1 rounded-md text-[#7C7896] hover:text-[#25233A] hover:bg-[#EAE6F8]"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}
