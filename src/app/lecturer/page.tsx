import { redirect } from "next/navigation";

export default async function LecturerRouteBridge({
  searchParams,
}: {
  searchParams: Promise<{ nb?: string }>;
}) {
  const params = await searchParams;
  const nbQuery = params?.nb ? `&nb=${encodeURIComponent(params.nb)}` : "";
  redirect(`/workspace?role=lecturer${nbQuery}`);
}
