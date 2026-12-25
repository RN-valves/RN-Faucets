import type { Metadata } from "next";
import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import Blog from "@/models/Blog";
import { escapeRegex } from "@/lib/security";

async function findBlogByParam(rawSlug: string) {
  const decodedSlug = decodeURIComponent(rawSlug).trim();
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
  return (await Blog.findOne({ $or: orConditions, status: "Published" }).lean()) as any;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  try {
    const { slug } = await params;
    const decodedSlug = decodeURIComponent(slug).trim();
    const blog = await findBlogByParam(slug);

    if (!blog) {
      return {
        title: "Blog Article | RN Valves & Faucets",
        description:
          "Explore bathroom design trends, plumbing tips, and bathware guides from RN Valves & Faucets.",
        robots: {
          index: false,
          follow: false,
        },
      };
    }

    const seoTitle = String(blog.seoTitle || "").trim();
    const title = seoTitle || `${blog.title} | RN Valves & Faucets`;
    const description =
      String(blog.metaDescription || "").trim() ||
      blog.summary ||
      "Explore bathroom design trends, plumbing tips, and bathware guides from RN Valves & Faucets.";
    const defaultCanonical = `https://rnvalves.com/blogs/${encodeURIComponent(
      blog.slug || decodedSlug
    )}`;
    const canonicalUrl = String(blog.canonicalUrl || "").trim() || defaultCanonical;
    const imageUrl = blog.image
      ? blog.image.startsWith("http")
        ? blog.image
        : `https://rnvalves.com${blog.image.startsWith("/") ? "" : "/"}${blog.image}`
      : "https://rnvalves.com/rn-header-logo.svg";

    const robotsRaw = String(blog.robots || "index, follow").toLowerCase();
    const noIndex = robotsRaw.includes("noindex") || blog.status === "Draft";
    const noFollow = robotsRaw.includes("nofollow");

    const keywords: string[] = [];
    if (blog.focusKeyword) keywords.push(String(blog.focusKeyword));
    if (Array.isArray(blog.tags)) {
      blog.tags.forEach((t: any) => {
        if (t) keywords.push(String(t));
      });
    }

    return {
      title,
      description,
      ...(keywords.length > 0 ? { keywords } : {}),
      robots: {
        index: !noIndex,
        follow: !noFollow,
      },
      alternates: {
        canonical: canonicalUrl,
      },
      openGraph: {
        title,
        description,
        url: canonicalUrl,
        type: "article",
        publishedTime: blog.publishedAt || undefined,
        authors: blog.author ? [blog.author] : undefined,
        images: [{ url: imageUrl, alt: blog.imageAlt || blog.title }],
      },
      twitter: {
        card: "summary_large_image",
        title,
        description,
        images: [imageUrl],
      },
    };
  } catch {
    return {
      title: "Blogs & Bathware Insights | RN Valves & Faucets",
    };
  }
}

export default async function BlogDetailLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ slug: string }>;
}) {
  let jsonLd: Record<string, any> | null = null;
  try {
    const { slug } = await params;
    const blog = await findBlogByParam(slug);
    if (blog) {
      const url =
        String(blog.canonicalUrl || "").trim() ||
        `https://rnvalves.com/blogs/${encodeURIComponent(blog.slug || slug)}`;
      const imageUrl = blog.image
        ? blog.image.startsWith("http")
          ? blog.image
          : `https://rnvalves.com${blog.image.startsWith("/") ? "" : "/"}${blog.image}`
        : "https://rnvalves.com/rn-header-logo.svg";
      jsonLd = {
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        headline: String(blog.seoTitle || blog.title || "").trim(),
        description: String(blog.metaDescription || blog.summary || "").trim(),
        image: imageUrl,
        url,
        datePublished: blog.publishedAt || blog.createdAt,
        dateModified: blog.updatedAt || blog.publishedAt,
        author: {
          "@type": "Person",
          name: blog.author || "RN Valves & Faucets",
        },
        publisher: {
          "@type": "Organization",
          name: "RN Valves & Faucets",
          logo: {
            "@type": "ImageObject",
            url: "https://rnvalves.com/rn-header-logo.svg",
          },
        },
        articleSection: blog.category || "Bath Design & Care",
        keywords: [
          ...(blog.focusKeyword ? [blog.focusKeyword] : []),
          ...(Array.isArray(blog.tags) ? blog.tags : []),
        ].join(", "),
      };
    }
  } catch {
    jsonLd = null;
  }

  return (
    <>
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />
      )}
      {children}
    </>
  );
}
