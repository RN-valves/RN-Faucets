import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function SearchRedirectPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; search?: string; query?: string }>;
}) {
  const params = await searchParams;
  const term = (params.q || params.search || params.query || "").trim();

  if (term) {
    redirect(`/faucets/all?search=${encodeURIComponent(term)}`);
  }

  redirect("/faucets/all");
}
