"use client";

import React from "react";
import { AlertCircle, Inbox, Loader2, RotateCcw } from "lucide-react";
import { Button } from "./Button";
import { cn } from "@/lib/utils";

export interface LoadingStateProps {
  title?: string;
  description?: string;
  compact?: boolean;
  className?: string;
}

export function LoadingState({
  title = "Đang tải dữ liệu...",
  description,
  compact = false,
  className,
}: LoadingStateProps) {
  return (
    <div
      role="status"
      className={cn(
        "lumi-card flex flex-col items-center justify-center text-center",
        compact ? "p-6 gap-2.5" : "p-10 sm:p-12 gap-3.5",
        className
      )}
    >
      <div className="h-11 w-11 rounded-2xl bg-[#F4F0FF] border border-[#DDD4FA] flex items-center justify-center">
        <Loader2 className="h-5 w-5 animate-spin text-[#6C55C7]" />
      </div>
      <div className="space-y-1 max-w-md">
        <p className="font-heading text-sm sm:text-base font-bold text-[#25233A]">
          {title}
        </p>
        {description && (
          <p className="text-xs sm:text-sm text-[#6E6A89] leading-relaxed">
            {description}
          </p>
        )}
      </div>
    </div>
  );
}

export function SkeletonCard({ lines = 3 }: { lines?: number }) {
  return (
    <div className="lumi-card p-5 space-y-3 animate-pulse">
      <div className="h-4 w-1/3 rounded-lg bg-[#EAE6F8]" />
      {Array.from({ length: lines }).map((_, idx) => (
        <div
          key={idx}
          className={cn(
            "h-3 rounded-lg bg-[#F1EFFA]",
            idx === lines - 1 ? "w-2/3" : "w-full"
          )}
        />
      ))}
    </div>
  );
}

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "lumi-card p-8 sm:p-10 text-center flex flex-col items-center justify-center gap-3.5",
        className
      )}
    >
      <div className="h-12 w-12 rounded-2xl bg-[#F4F0FF] text-[#6C55C7] border border-[#DDD4FA] flex items-center justify-center">
        {icon || <Inbox className="h-6 w-6" />}
      </div>
      <div className="space-y-1 max-w-md">
        <h3 className="font-heading text-base font-bold text-[#25233A]">
          {title}
        </h3>
        <p className="text-xs sm:text-sm text-[#6E6A89] leading-relaxed">
          {description}
        </p>
      </div>
      {actionLabel && onAction && (
        <Button variant="primary" size="md" onClick={onAction} className="mt-1">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

export interface ErrorStateProps {
  title?: string;
  message: string;
  retryLabel?: string;
  onRetry?: () => void;
  secondaryAction?: React.ReactNode;
  className?: string;
}

export function ErrorState({
  title = "Không thể hoàn tất yêu cầu",
  message,
  retryLabel = "Thử lại",
  onRetry,
  secondaryAction,
  className,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn(
        "rounded-2xl border border-[#F6C5CE] bg-[#FDF0F2] p-5 sm:p-6 text-[#25233A] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4",
        className
      )}
    >
      <div className="flex items-start gap-3">
        <div className="h-10 w-10 rounded-xl bg-white border border-[#F6C5CE] text-[#DC4C64] flex items-center justify-center shrink-0">
          <AlertCircle className="h-5 w-5" />
        </div>
        <div className="space-y-1">
          <h4 className="font-heading text-sm font-bold text-[#8E2034]">
            {title}
          </h4>
          <p className="text-xs sm:text-sm text-[#6E2534] leading-relaxed">
            {message}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {secondaryAction}
        {onRetry && (
          <Button
            variant="outline"
            size="sm"
            onClick={onRetry}
            leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
          >
            {retryLabel}
          </Button>
        )}
      </div>
    </div>
  );
}
