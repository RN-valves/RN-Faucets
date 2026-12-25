import { Suspense } from "react";
import BlogsListClient from "./BlogsListClient";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default function AdminBlogsPage() {
  return (
    <Suspense fallback={null}>
      <BlogsListClient />
    </Suspense>
  );
}
