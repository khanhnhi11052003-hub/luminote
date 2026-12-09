"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { StudyNotebook, UserRole } from "@/types/luminote";
import { loadNotebooks, saveNotebooks, saveRole } from "@/lib/storage";
import { LandingNavbar } from "@/components/landing/LandingNavbar";
import { HeroDropzoneSection } from "@/components/landing/HeroDropzoneSection";
import { RolesAndFeaturesSection } from "@/components/landing/RolesAndFeaturesSection";
import { WorkflowAndPricingSection } from "@/components/landing/WorkflowAndPricingSection";
import { FaqAndFooterSection } from "@/components/landing/FaqAndFooterSection";

const ROLE_ROUTE_MAP: Record<UserRole, string> = {
  student: "/student",
  lecturer: "/lecturer",
  parent: "/parent",
};

export default function LandingPage() {
  const router = useRouter();
  const [role, setRole] = useState<UserRole>("student");

  const navigateToSubsystem = (
    targetRole: UserRole,
    notebook?: StudyNotebook
  ) => {
    saveRole(targetRole);
    const baseRoute = ROLE_ROUTE_MAP[targetRole];

    if (notebook) {
      const existing = loadNotebooks();
      const next = [notebook, ...existing.filter((n) => n.id !== notebook.id)];
      saveNotebooks(next);
      router.push(`${baseRoute}?nb=${encodeURIComponent(notebook.id)}`);
      return;
    }

    router.push(baseRoute);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F7FC] text-[#25233A]">
      <LandingNavbar
        role={role}
        onRoleChange={setRole}
        onGoToRole={(r) => navigateToSubsystem(r)}
      />

      <HeroDropzoneSection
        role={role}
        onOpenNotebook={(r, nb) => navigateToSubsystem(r, nb)}
      />

      <RolesAndFeaturesSection
        onGoToRole={(r) => navigateToSubsystem(r)}
      />

      <WorkflowAndPricingSection
        onGoToRole={(r) => navigateToSubsystem(r)}
      />

      <FaqAndFooterSection
        onGoToRole={(r) => navigateToSubsystem(r)}
      />
    </div>
  );
}
