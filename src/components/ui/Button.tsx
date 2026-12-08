"use client";

import React from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "outline"
  | "ghost"
  | "success"
  | "warning"
  | "danger";

export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-[#6C55C7] text-white border border-[#6C55C7] hover:bg-[#5B44B2] hover:border-[#5B44B2] active:bg-[#4C379E] shadow-xs",
  secondary:
    "bg-[#F4F0FF] text-[#6C55C7] border border-[#DDD4FA] hover:bg-[#EAE3FF] active:bg-[#DFD5FD]",
  outline:
    "bg-white text-[#25233A] border border-[#E6E2F2] hover:border-[#6C55C7] hover:text-[#6C55C7] hover:bg-[#F9F8FE] active:bg-[#F4F0FF]",
  ghost:
    "bg-transparent text-[#585472] border border-transparent hover:bg-[#F4F0FF] hover:text-[#6C55C7] active:bg-[#EAE3FF]",
  success:
    "bg-[#299B72] text-white border border-[#299B72] hover:bg-[#238662] active:bg-[#1D7052] shadow-xs",
  warning:
    "bg-[#FDF6EC] text-[#B8771D] border border-[#F5DAB1] hover:bg-[#FAECD8] active:bg-[#F5DFBF]",
  danger:
    "bg-[#FDF0F2] text-[#C83750] border border-[#F6C5CE] hover:bg-[#FADCE1] active:bg-[#F6C5CE]",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "min-h-[34px] px-3 py-1.5 text-xs rounded-lg gap-1.5",
  md: "min-h-[40px] px-4 py-2 text-xs sm:text-sm rounded-xl gap-2",
  lg: "min-h-[46px] px-5 py-2.5 text-sm sm:text-base rounded-xl gap-2.5",
};

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  leftIcon,
  rightIcon,
  disabled,
  className,
  children,
  type = "button",
  ...rest
}: ButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      className={cn(
        "inline-flex items-center justify-center font-heading font-semibold whitespace-nowrap select-none transition-all duration-150",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6C55C7]/35 focus-visible:ring-offset-1",
        "disabled:opacity-55 disabled:cursor-not-allowed disabled:pointer-events-none",
        !isDisabled && "hover:-translate-y-[1px] active:translate-y-0",
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        className
      )}
      {...rest}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin shrink-0" />
      ) : (
        leftIcon && <span className="shrink-0">{leftIcon}</span>
      )}
      <span>{children}</span>
      {!loading && rightIcon && <span className="shrink-0">{rightIcon}</span>}
    </button>
  );
}
