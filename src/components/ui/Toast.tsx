"use client";

import React, { createContext, useCallback, useContext, useState } from "react";
import { CheckCircle2, AlertTriangle, AlertCircle, Info, X } from "lucide-react";
import { uid } from "@/lib/utils";

export type ToastType = "success" | "warning" | "error" | "info";

export interface ToastItem {
  id: string;
  type: ToastType;
  title: string;
  description?: string;
}

interface ToastContextValue {
  notify: (params: {
    type?: ToastType;
    title: string;
    description?: string;
    durationMs?: number;
  }) => void;
}

const ToastContext = createContext<ToastContextValue>({
  notify: () => {},
});

export function useToast() {
  return useContext(ToastContext);
}

const TOAST_STYLES: Record<
  ToastType,
  { wrap: string; icon: React.ReactNode }
> = {
  success: {
    wrap: "border-[#B8E6D4] bg-[#EAF7F2] text-[#1A5E45]",
    icon: <CheckCircle2 className="h-4 w-4 text-[#299B72] shrink-0 mt-0.5" />,
  },
  warning: {
    wrap: "border-[#F5DAB1] bg-[#FDF6EC] text-[#7D4F12]",
    icon: <AlertTriangle className="h-4 w-4 text-[#E6A23C] shrink-0 mt-0.5" />,
  },
  error: {
    wrap: "border-[#F6C5CE] bg-[#FDF0F2] text-[#8E2034]",
    icon: <AlertCircle className="h-4 w-4 text-[#DC4C64] shrink-0 mt-0.5" />,
  },
  info: {
    wrap: "border-[#DDD4FA] bg-[#F4F0FF] text-[#3E2E85]",
    icon: <Info className="h-4 w-4 text-[#6C55C7] shrink-0 mt-0.5" />,
  },
};

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback(
    ({
      type = "info",
      title,
      description,
      durationMs = 4200,
    }: {
      type?: ToastType;
      title: string;
      description?: string;
      durationMs?: number;
    }) => {
      const id = uid("toast");
      setToasts((prev) => [...prev.slice(-3), { id, type, title, description }]);
      if (durationMs > 0) {
        setTimeout(() => removeToast(id), durationMs);
      }
    },
    [removeToast]
  );

  return (
    <ToastContext.Provider value={{ notify }}>
      {children}
      <div
        aria-live="polite"
        className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2rem)] pointer-events-none"
      >
        {toasts.map((t) => {
          const style = TOAST_STYLES[t.type];
          return (
            <div
              key={t.id}
              className={`pointer-events-auto rounded-xl border px-4 py-3 shadow-lg flex items-start justify-between gap-3 lumi-subtab-panel ${style.wrap}`}
            >
              <div className="flex items-start gap-2.5 min-w-0">
                {style.icon}
                <div className="min-w-0">
                  <p className="font-heading text-xs sm:text-sm font-bold leading-snug">
                    {t.title}
                  </p>
                  {t.description && (
                    <p className="text-xs opacity-90 mt-0.5 leading-relaxed">
                      {t.description}
                    </p>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => removeToast(t.id)}
                aria-label="Đóng thông báo"
                className="p-1 rounded-md opacity-70 hover:opacity-100 transition shrink-0"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}
