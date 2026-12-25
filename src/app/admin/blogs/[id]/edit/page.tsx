import mongoose from "mongoose";
import Link from "next/link";
import { connectDB } from "@/lib/mongodb";
import Blog from "@/models/Blog";
import BlogSeoEditor, { type BlogEditorInitialData } from "@/components/admin/BlogSeoEditor";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function AdminEditBlogPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const decoded = decodeURIComponent(id).trim();

  await connectDB();
  const orConditions: any[] = [{ id: decoded }, { slug: decoded }];
  if (mongoose.Types.ObjectId.isValid(decoded)) {
    orConditions.unshift({ _id: decoded });
  }

  const blogDoc: any = await Blog.findOne({ $or: orConditions }).lean();

  if (!blogDoc) {
    return (
      <div
        style={{
          padding: "60px 24px",
          maxWidth: "520px",
          margin: "0 auto",
          textAlign: "center",
          fontFamily: "'Manrope', system-ui, sans-serif",
        }}
      >
        <h2 style={{ fontSize: "20px", fontWeight: 800, marginBottom: "8px" }}>
          Blog Article Not Found
        </h2>
        <p style={{ fontSize: "13.5px", opacity: 0.7, marginBottom: "20px" }}>
          The requested blog article could not be located in the database.
        </p>
        <Link
          href="/admin/blogs"
          style={{
            display: "inline-flex",
            padding: "10px 20px",
            borderRadius: "8px",
            background: "#0077B6",
            color: "#FFFFFF",
            fontWeight: 700,
            fontSize: "13.5px",
            textDecoration: "none",
          }}
        >
          ← Back to Blogs
        </Link>
      </div>
    );
  }

  const initialBlog: BlogEditorInitialData = {
    _id: blogDoc._id?.toString(),
    id: blogDoc.id || "",
    title: blogDoc.title || "",
    slug: blogDoc.slug || "",
    author: blogDoc.author || "RN Architectural Team",
    category: blogDoc.category || "Bath Design & Care",
    image: blogDoc.image || "",
    imageAlt: blogDoc.imageAlt || "",
    summary: blogDoc.summary || "",
    content: blogDoc.content || "",
    status: blogDoc.status || "Published",
    publishedAt: blogDoc.publishedAt || "",
    focusKeyword: blogDoc.focusKeyword || "",
    seoTitle: blogDoc.seoTitle || "",
    metaDescription: blogDoc.metaDescription || "",
    canonicalUrl: blogDoc.canonicalUrl || "",
    robots: blogDoc.robots || "index, follow",
    tags: Array.isArray(blogDoc.tags) ? blogDoc.tags : [],
  };

  return <BlogSeoEditor mode="edit" initialBlog={initialBlog} />;
}
