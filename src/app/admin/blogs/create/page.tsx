import BlogSeoEditor from "@/components/admin/BlogSeoEditor";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default function AdminCreateBlogPage() {
  return <BlogSeoEditor mode="create" />;
}
