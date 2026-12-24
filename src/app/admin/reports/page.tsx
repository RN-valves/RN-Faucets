import ReportsClient from "./ReportsClient";

// Always server-render /admin/reports dynamically so Next.js & Cloudflare never
// serve stale statically-prerendered HTML/RSC referencing old deleted chunk hashes.
export const dynamic = "force-dynamic";
export const revalidate = 0;

export default function AdminReportsPage() {
  return <ReportsClient />;
}
