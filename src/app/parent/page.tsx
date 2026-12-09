"use client";

import React, { useEffect, useState } from "react";
import {
  BookOpen,
  HeartHandshake,
  LayoutDashboard,
  Users,
} from "lucide-react";
import { saveRole } from "@/lib/storage";
import {
  ParentMobileTab,
  ParentWorkspace,
} from "@/components/ParentWorkspace";
import { AppHeader, RoleSidebar, SidebarNavItem } from "@/components/ui/AppShell";

export default function ParentPage() {
  const [activeNav, setActiveNav] = useState<ParentMobileTab>("dashboard");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    saveRole("parent");
  }, []);

  const navItems: SidebarNavItem[] = [
    {
      id: "dashboard",
      label: "Tổng quan đồng hành",
      icon: <LayoutDashboard className="h-4 w-4" />,
    },
    {
      id: "subjects",
      label: "Kết quả bài kiểm tra",
      icon: <BookOpen className="h-4 w-4" />,
    },
    {
      id: "children",
      label: "Hồ sơ con liên kết",
      icon: <Users className="h-4 w-4" />,
      badge: 2,
    },
    {
      id: "goals",
      label: "Gợi ý đồng hành",
      icon: <HeartHandshake className="h-4 w-4" />,
    },
  ];

  const notifications = [
    {
      id: "pn_1",
      title: "Báo cáo học tập tuần & tháng đã đồng bộ mới nhất",
      time: "Hôm nay",
    },
    {
      id: "pn_2",
      title: "Dữ liệu được bảo vệ bởi cơ chế phân quyền của Sinh viên",
      time: "Bảo mật LumiNote",
    },
  ];

  return (
    <div data-role="parent" className="lumi-shell min-h-screen flex flex-col">
      <AppHeader
        role="parent"
        accountName="Chị Lê Thu Hương"
        accountSub="Phân hệ Phụ huynh"
        notifications={notifications}
        sidebarCollapsed={sidebarCollapsed}
        onToggleSidebar={() => setSidebarCollapsed((c) => !c)}
        mobileMenuOpen={mobileMenuOpen}
        onToggleMobileMenu={() => setMobileMenuOpen((m) => !m)}
      />

      <div className="flex-1 flex max-w-[1560px] w-full mx-auto">
        <RoleSidebar
          roleLabel="Phân hệ Phụ huynh"
          roleSubLabel="Đồng hành trực quan • Tôn trọng riêng tư"
          navItems={navItems}
          activeNavId={activeNav}
          onSelectNav={(id) => setActiveNav(id as ParentMobileTab)}
          collapsed={sidebarCollapsed}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        <main className="flex-1 p-5 sm:p-7 lg:p-8 overflow-y-auto">
          <ParentWorkspace
            activeTab={activeNav}
            onTabChange={setActiveNav}
          />
        </main>
      </div>
    </div>
  );
}
