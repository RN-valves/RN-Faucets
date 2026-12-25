import mongoose from "mongoose";
import { notFound, permanentRedirect } from "next/navigation";
import { connectDB } from "@/lib/mongodb";
import Blog from "@/models/Blog";
import { escapeRegex } from "@/lib/security";
import BlogDetailClient from "./BlogDetailClient";

export const dynamic = "force-dynamic";

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug: rawSlug } = await params;
  const decodedSlug = decodeURIComponent(rawSlug || "").trim();

  let matchedBlog: any = null;
  let allPublishedBlogs: any[] = [];
  let redirectSlug: string | null = null;
  let lookupFailed = false;

  try {
    await connectDB();
    const escaped = escapeRegex(decodedSlug);
    const orConditions: any[] = [
      { slug: decodedSlug },
      { slug: new RegExp(`^${escaped}$`, "i") },
      { id: decodedSlug },
    ];
    if (mongoose.Types.ObjectId.isValid(decodedSlug) && decodedSlug.length === 24) {
      orConditions.push({ _id: new mongoose.Types.ObjectId(decodedSlug) });
    }

    const [blogDoc, listDocs] = await Promise.all([
      Blog.findOne({
        $or: orConditions,
        status: "Published",
      }).lean(),
      Blog.find({ status: "Published" })
        .select("_id id title slug author category image summary content publishedAt")
        .sort({ publishedAt: -1, createdAt: -1 })
        .lean(),
    ]);

    if (blogDoc) {
      const canonicalSlug = String((blogDoc as any).slug || "").trim();
      if (canonicalSlug && decodedSlug !== canonicalSlug) {
        redirectSlug = canonicalSlug;
      } else {
        matchedBlog = JSON.parse(JSON.stringify(blogDoc));
        allPublishedBlogs = JSON.parse(JSON.stringify(listDocs || []));
      }
    }
  } catch (err) {
    console.error("SSR BlogDetailPage error:", err);
    lookupFailed = true;
  }

  if (redirectSlug) {
    permanentRedirect(`/blogs/${encodeURIComponent(redirectSlug)}`);
  }

  // Return true HTTP 404 (not HTTP 200 + noindex) for missing or unpublished blogs
  if (!matchedBlog && !lookupFailed) {
    notFound();
  }

  return (
    <BlogDetailClient
      initialBlog={matchedBlog}
      initialAllBlogs={allPublishedBlogs}
    />
  );
}
