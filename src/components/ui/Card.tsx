import React from "react";
import { cn } from "@/lib/utils";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  interactive?: boolean;
  muted?: boolean;
  padding?: "none" | "sm" | "md" | "lg";
}

const PADDING_MAP = {
  none: "",
  sm: "p-4",
  md: "p-5 sm:p-6",
  lg: "p-6 sm:p-8",
};

export function Card({
  interactive = false,
  muted = false,
  padding = "md",
  className,
  children,
  ...rest
}: CardProps) {
  return (
    <div
      className={cn(
        interactive ? "lumi-card-interactive" : "lumi-card",
        muted && "lumi-surface-muted",
        PADDING_MAP[padding],
        className
      )}
      {...rest}
    >
      {children}
    </div>
  );
}

export interface StatCardProps {
  label: string;
  value: string | number;
  sub?: string;
  icon: React.ReactNode;
  tone?: "purple" | "success" | "warning" | "neutral";
  onClick?: () => void;
}

const TONE_MAP: Record<NonNullable<StatCardProps["tone"]>, string> = {
  purple: "bg-[#F4F0FF] text-[#6C55C7]",
  success: "bg-[#EAF7F2] text-[#299B72]",
  warning: "bg-[#FDF6EC] text-[#E6A23C]",
  neutral: "bg-[#F1EFFA] text-[#25233A]",
};

export function StatCard({
  label,
  value,
  sub,
  icon,
  tone = "purple",
  onClick,
}: StatCardProps) {
  return (
    <Card
      interactive={Boolean(onClick)}
      onClick={onClick}
      className={cn("space-y-3", onClick && "cursor-pointer")}
      padding="md"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-heading text-xs font-semibold text-[#6E6A89]">
          {label}
        </span>
        <div
          className={cn(
            "h-9 w-9 rounded-xl flex items-center justify-center shrink-0",
            TONE_MAP[tone]
          )}
        >
          {icon}
        </div>
      </div>
      <div>
        <div className="font-mono-badge text-2xl font-extrabold text-[#25233A]">
          {value}
        </div>
        {sub && <div className="text-xs text-[#6E6A89] mt-0.5">{sub}</div>}
      </div>
    </Card>
  );
}
