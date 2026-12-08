"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Bell,
  ChevronDown,
  GraduationCap,
  HeartHandshake,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  Sparkles,
  Sun,
  User,
  X,
} from "lucide-react";
import { ThemeMode, UserRole } from "@/types/luminote";
import { SearchInput } from "./Input";
import { cn } from "@/lib/utils";

export interface SidebarNavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  badge?: string | number;
}

export interface RoleSidebarProps {
  roleLabel: string;
  roleSubLabel?: string;
  navItems: SidebarNavItem[];
  activeNavId: string;
  onSelectNav: (id: string) => void;
  collapsed: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  topSlot?: React.ReactNode;
  middleSlot?: React.ReactNode;
  bottomSlot?: React.ReactNode;
}

export function RoleSidebar({
  roleLabel,
  roleSubLabel,
  navItems,
  activeNavId,
  onSelectNav,
  collapsed,
  mobileOpen,
  onCloseMobile,
  topSlot,
  middleSlot,
  bottomSlot,
}: RoleSidebarProps) {
  if (collapsed && !mobileOpen) return null;

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-[#25233A]/35 backdrop-blur-2xs lg:hidden"
          onClick={onCloseMobile}
        />
      )}
      <aside
        className={cn(
          mobileOpen
            ? "fixed inset-y-16 left-0 z-40 flex flex-col shadow-2xl"
            : "hidden",
          "lg:static lg:flex lg:flex-col justify-between w-70 shrink-0 border-r p-4 gap-5 overflow-y-auto transition-colors"
        )}
        style={{
          backgroundColor: "var(--lumi-card)",
          borderColor: "var(--lumi-border)",
        }}
      >
        <div className="space-y-4">
          <div className="px-2 py-2 rounded-xl bg-[#F4F0FF] border border-[#DDD4FA]">
            <div className="font-heading text-xs font-extrabold text-[#6C55C7] uppercase tracking-wider">
              {roleLabel}
            </div>
            {roleSubLabel && (
              <div className="text-[11px] text-[#585472] mt-0.5">
                {roleSubLabel}
              </div>
            )}
          </div>

          {topSlot}

          <nav className="space-y-1" aria-label="Điều hướng phân hệ">
            {navItems.map((item) => {
              const active = item.id === activeNavId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectNav(item.id);
                    onCloseMobile();
                  }}
                  className={cn(
                    "w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl font-heading text-xs sm:text-sm font-semibold transition-all",
                    active
                      ? "bg-[#6C55C7] text-white shadow-xs"
                      : "lumi-muted hover:bg-[#F4F0FF] hover:text-[#6C55C7]"
                  )}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <span className="shrink-0">{item.icon}</span>
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.badge !== undefined && (
                    <span
                      className={cn(
                        "font-mono-badge text-[11px] font-bold px-2 py-0.5 rounded-full shrink-0",
                        active
                          ? "bg-white/20 text-white"
                          : "bg-[#F4F0FF] text-[#6C55C7]"
                      )}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {middleSlot}
        </div>

        {bottomSlot && <div className="pt-2">{bottomSlot}</div>}
      </aside>
    </>
  );
}

export interface HeaderNotification {
  id: string;
  title: string;
  time: string;
  tone?: "info" | "success" | "warning";
}

export interface AppHeaderProps {
  role: UserRole;
  accountName: string;
  accountSub: string;
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
  searchPlaceholder?: string;
  notifications?: HeaderNotification[];
  sidebarCollapsed?: boolean;
  onToggleSidebar?: () => void;
  mobileMenuOpen?: boolean;
  onToggleMobileMenu?: () => void;
  theme?: ThemeMode;
  onToggleTheme?: () => void;
  isGeminiReady?: boolean;
  onOpenSettings?: () => void;
  primaryAction?: React.ReactNode;
  roleLinks?: { role: UserRole; label: string; href: string }[];
}

const DEFAULT_ROLE_LINKS: { role: UserRole; label: string; href: string }[] = [
  { role: "student", label: "Phân hệ Sinh viên", href: "/student" },
  { role: "lecturer", label: "Phân hệ Giảng viên", href: "/lecturer" },
  { role: "parent", label: "Phân hệ Phụ huynh", href: "/parent" },
];

export function AppHeader({
  role,
  accountName,
  accountSub,
  searchQuery = "",
  onSearchChange,
  searchPlaceholder,
  notifications = [],
  sidebarCollapsed = false,
  onToggleSidebar,
  mobileMenuOpen = false,
  onToggleMobileMenu,
  theme = "light",
  onToggleTheme,
  isGeminiReady = false,
  onOpenSettings,
  primaryAction,
  roleLinks = DEFAULT_ROLE_LINKS,
}: AppHeaderProps) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);

  const roleIcon =
    role === "lecturer" ? (
      <GraduationCap className="h-4 w-4 text-[#6C55C7]" />
    ) : role === "parent" ? (
      <HeartHandshake className="h-4 w-4 text-[#6C55C7]" />
    ) : (
      <User className="h-4 w-4 text-[#6C55C7]" />
    );

  return (
    <header
      className="sticky top-0 z-30 h-16 border-b backdrop-blur-md px-4 lg:px-6 flex items-center transition-colors"
      style={{
        backgroundColor:
          role === "student" && theme === "dark"
            ? "rgba(19, 17, 32, 0.92)"
            : "rgba(255, 255, 255, 0.94)",
        borderColor: "var(--lumi-border)",
      }}
    >
      <div className="max-w-[1640px] w-full mx-auto flex items-center justify-between gap-3">
        {/* Left: Sidebar Toggle + Brand */}
        <div className="flex items-center gap-2.5 shrink-0">
          {onToggleMobileMenu && (
            <button
              type="button"
              onClick={onToggleMobileMenu}
              aria-label="Mở menu điều hướng"
              className="lg:hidden p-2 rounded-xl border transition"
              style={{
                borderColor: "var(--lumi-border)",
                color: "var(--lumi-text)",
              }}
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          )}

          {onToggleSidebar && (
            <button
              type="button"
              onClick={onToggleSidebar}
              title={sidebarCollapsed ? "Mở thanh điều hướng" : "Thu gọn thanh điều hướng"}
              className="hidden lg:inline-flex p-2 rounded-xl hover:bg-[#F4F0FF] hover:text-[#6C55C7] transition"
              style={{ color: "var(--lumi-muted)" }}
            >
              {sidebarCollapsed ? (
                <PanelLeftOpen className="h-4 w-4" />
              ) : (
                <PanelLeftClose className="h-4 w-4" />
              )}
            </button>
          )}

          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="h-9 w-9 rounded-xl bg-[#6C55C7] flex items-center justify-center shadow-xs">
              <Sparkles className="h-4 w-4 text-white" />
            </div>
            <div className="leading-tight">
              <span className="font-heading text-base font-extrabold tracking-[-0.02em] lumi-heading block">
                LumiNote
              </span>
              <span className="hidden sm:block text-[10px] font-medium lumi-muted group-hover:text-[#6C55C7] transition">
                Thắp sáng tri thức
              </span>
            </div>
          </Link>
        </div>

        {/* Center: Search Bar */}
        {onSearchChange && (
          <div className="hidden md:block flex-1 max-w-md mx-4">
            <SearchInput
              value={searchQuery}
              onChange={onSearchChange}
              placeholder={searchPlaceholder}
            />
          </div>
        )}

        {/* Right: Primary CTA + AI Status + Theme + Notifications + Account */}
        <div className="flex items-center gap-2 shrink-0">
          {primaryAction}

          {onToggleTheme && role === "student" && (
            <button
              type="button"
              onClick={onToggleTheme}
              title="Chuyển chế độ Sáng / Tối"
              className="p-2 rounded-xl border hover:border-[#6C55C7] transition"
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
          )}

          {onOpenSettings && (
            <button
              type="button"
              onClick={onOpenSettings}
              title="Cấu hình kết nối Google Gemini AI"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-heading font-semibold hover:border-[#6C55C7] transition"
              style={{
                backgroundColor: "var(--lumi-card)",
                borderColor: "var(--lumi-border)",
                color: "var(--lumi-text)",
              }}
            >
              <span
                className={cn(
                  "h-2 w-2 rounded-full",
                  isGeminiReady ? "bg-[#299B72]" : "bg-[#E6A23C]"
                )}
              />
              <span className="hidden xl:inline">
                {isGeminiReady ? "Gemini AI" : "Cấu hình AI"}
              </span>
              <Settings className="h-3.5 w-3.5 xl:hidden" />
            </button>
          )}

          {/* Notifications Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setNotifOpen((v) => !v);
                setAccountOpen(false);
              }}
              aria-label="Thông báo"
              className="relative p-2 rounded-xl border hover:border-[#6C55C7] transition"
              style={{
                backgroundColor: "var(--lumi-card)",
                borderColor: "var(--lumi-border)",
                color: "var(--lumi-text)",
              }}
            >
              <Bell className="h-4 w-4" />
              {notifications.length > 0 && (
                <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-[#6C55C7]" />
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-80 rounded-2xl bg-white text-[#25233A] border border-[#E6E2F2] shadow-xl p-3 space-y-2 z-50 lumi-subtab-panel">
                <div className="flex items-center justify-between px-2 py-1 border-b border-[#F1EFFA]">
                  <span className="font-heading text-xs font-bold text-[#25233A]">
                    Thông báo ({notifications.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => setNotifOpen(false)}
                    className="text-xs text-[#6C55C7] font-semibold hover:underline"
                  >
                    Đóng
                  </button>
                </div>
                {notifications.length === 0 ? (
                  <p className="text-xs text-[#7C7896] text-center py-4">
                    Chưa có thông báo mới.
                  </p>
                ) : (
                  <div className="space-y-1.5 max-h-64 overflow-y-auto">
                    {notifications.map((n) => (
                      <div
                        key={n.id}
                        className="rounded-xl p-2.5 bg-[#FAF9FE] border border-[#F1EFFA] text-xs space-y-0.5"
                      >
                        <p className="font-medium text-[#25233A] leading-snug">
                          {n.title}
                        </p>
                        <span className="font-mono-badge text-[10px] text-[#7C7896]">
                          {n.time}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Account & Role Switcher Menu */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setAccountOpen((v) => !v);
                setNotifOpen(false);
              }}
              className="inline-flex items-center gap-2 pl-2 pr-2.5 py-1.5 rounded-xl border hover:border-[#6C55C7] transition"
              style={{
                backgroundColor: "var(--lumi-card)",
                borderColor: "var(--lumi-border)",
                color: "var(--lumi-text)",
              }}
            >
              <span className="h-7 w-7 rounded-lg bg-[#F4F0FF] flex items-center justify-center shrink-0">
                {roleIcon}
              </span>
              <span className="hidden sm:block text-left leading-tight">
                <span className="block font-heading text-xs font-bold truncate max-w-[116px]">
                  {accountName}
                </span>
                <span className="block text-[10px] lumi-muted truncate max-w-[116px]">
                  {accountSub}
                </span>
              </span>
              <ChevronDown className="h-3.5 w-3.5 lumi-muted" />
            </button>

            {accountOpen && (
              <div className="absolute right-0 mt-2 w-60 rounded-2xl bg-white text-[#25233A] border border-[#E6E2F2] shadow-xl p-2 z-50 lumi-subtab-panel">
                <div className="px-3 py-2 border-b border-[#F1EFFA]">
                  <p className="font-heading text-xs font-bold text-[#25233A]">
                    {accountName}
                  </p>
                  <p className="text-[11px] text-[#7C7896]">{accountSub}</p>
                </div>
                <div className="py-1.5 space-y-0.5">
                  <div className="px-3 py-1 text-[10px] font-mono-badge font-semibold uppercase text-[#7C7896]">
                    Chuyển phân hệ độc lập
                  </div>
                  {roleLinks.map((rl) => {
                    const isCurrent = rl.role === role;
                    return (
                      <Link
                        key={rl.role}
                        href={rl.href}
                        onClick={() => setAccountOpen(false)}
                        className={cn(
                          "flex items-center justify-between px-3 py-2 rounded-xl text-xs font-heading font-semibold transition",
                          isCurrent
                            ? "bg-[#F4F0FF] text-[#6C55C7]"
                            : "text-[#585472] hover:bg-[#FAF9FE] hover:text-[#25233A]"
                        )}
                      >
                        <span>{rl.label}</span>
                        {isCurrent && (
                          <span className="text-[10px] font-mono-badge">
                            Hiện tại
                          </span>
                        )}
                      </Link>
                    );
                  })}
                </div>
                <div className="pt-1 border-t border-[#F1EFFA]">
                  <Link
                    href="/"
                    onClick={() => setAccountOpen(false)}
                    className="block px-3 py-2 rounded-xl text-xs font-heading font-semibold text-[#585472] hover:bg-[#FAF9FE] hover:text-[#6C55C7]"
                  >
                    ← Về Trang chủ LumiNote
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
