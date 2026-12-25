import type { Metadata } from "next";
import { permanentRedirect } from "next/navigation";
import { connectDB } from "@/lib/mongodb";
import Category from "@/models/Category";
import { escapeRegex } from "@/lib/security";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug: rawSlug } = await params;
  const slug = decodeURIComponent(rawSlug || "").trim();
  const norm = slug.toLowerCase();
  if (!slug || norm === "index" || norm === "index.html" || norm === "index.php") {
    permanentRedirect("/");
  }

  let canonicalSlug = slug;
  let title =
    slug
      .replace(/-/g, " ")
      .replace(/\b\w/g, (l) => l.toUpperCase()) + " | RN Valves & Faucets";
  let description =
    "Explore premium Brass & PTMT bath fittings, CP faucets, showers, valves, and bathroom accessories by RN Valves & Faucets.";
  let imageUrl = "/apple-touch-icon.png?v=4";
  let foundValidCategory = false;

  try {
    await connectDB();
    const escaped = escapeRegex(slug);
    const cat: any = await Category.findOne({
      $or: [
        { slug: new RegExp(`^${escaped}$`, "i") },
        { id: slug },
      ],
      status: { $ne: "Inactive" },
      isVisibleWebsite: { $ne: false },
    }).lean();

    if (cat) {
      foundValidCategory = true;
      canonicalSlug = String(cat.slug || slug).trim();
      title = `${cat.name || slug} | RN Valves & Faucets`;
      description = cat.description || cat.title || description;
      imageUrl = cat.banner || cat.image || imageUrl;
    }
  } catch (err) {
    console.error("Failed to generate [slug] metadata:", err);
  }

  if (!foundValidCategory) {
    return {
      title: "Page Not Found | RN Valves & Faucets",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const canonicalUrl = `https://rnvalves.com/${encodeURIComponent(canonicalSlug)}`;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      images: [imageUrl],
    },
  };
}

export default function SlugLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
