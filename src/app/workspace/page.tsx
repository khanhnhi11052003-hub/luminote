import { redirect } from "next/navigation";

/**
 * Bộ chuyển hướng tương thích ngược cho các liên kết cũ (/workspace?role=...)
 * sang 3 phân hệ hoàn toàn độc lập: /student, /lecturer và /parent.
 */
export default async function LegacyWorkspaceRedirect({
  searchParams,
}: {
  searchParams: Promise<{ role?: string; nb?: string }>;
}) {
  const params = await searchParams;
  const role = params?.role;
  const nbQuery = params?.nb ? `?nb=${encodeURIComponent(params.nb)}` : "";

  if (role === "lecturer" || role === "teacher") {
    redirect(`/lecturer${nbQuery}`);
  }
  if (role === "parent") {
    redirect("/parent");
  }
  redirect(`/student${nbQuery}`);
}
