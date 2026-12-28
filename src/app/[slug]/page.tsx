import { notFound, permanentRedirect } from "next/navigation";
import { connectDB } from "@/lib/mongodb";
import Blog from "@/models/Blog";
import { escapeRegex } from "@/lib/security";
import {
  getPublicCategoriesCached,
  getPublicSubcategoriesCached,
} from "@/lib/catalogueData";
import {
  findActiveReplacementProduct,
  getPublicProductByIdentifier,
} from "@/lib/productSeo";
import { getProductPath } from "@/lib/productUrl";
import SlugCategoryClient from "./SlugCategoryClient";

export const dynamic = "force-dynamic";

export default async function DynamicCategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug: rawSlug } = await params;
  const decodedSlug = decodeURIComponent(rawSlug || "").trim();
  const normSlug = decodedSlug.toLowerCase();

  if (
    !normSlug ||
    normSlug === "index" ||
    normSlug === "index.html" ||
    normSlug === "index.php" ||
    normSlug === "index.htm"
  ) {
    permanentRedirect("/");
  }

  let matchedCategory: any = null;
  let matchedSubcategories: any[] = [];
  let recentBlogs: any[] = [];
  let redirectTarget: string | null = null;
  let lookupFailed = false;

  try {
    const [catsCached, subsCached] = await Promise.all([
      getPublicCategoriesCached(),
      getPublicSubcategoriesCached(),
    ]);

    const categories = Array.isArray(catsCached?.data) ? catsCached.data : [];
    const subcategories = Array.isArray(subsCached?.data) ? subsCached.data : [];

    // 1. Check active Category (canonical root landing page)
    const foundCategory = categories.find(
      (c: any) =>
        String(c.slug || "").trim().toLowerCase() === normSlug ||
        String(c.id || "").trim().toLowerCase() === normSlug ||
        String(c._id || "").trim().toLowerCase() === normSlug
    );

    if (foundCategory) {
      const canonicalCatSlug = String(foundCategory.slug || "").trim();
      if (canonicalCatSlug && decodedSlug !== canonicalCatSlug) {
        redirectTarget = `/${encodeURIComponent(canonicalCatSlug)}`;
      } else {
        matchedCategory = JSON.parse(JSON.stringify(foundCategory));
        const catId = foundCategory.id || foundCategory._id;
        const catNameLower = String(foundCategory.name || "").trim().toLowerCase();
        matchedSubcategories = JSON.parse(
          JSON.stringify(
            subcategories.filter((s: any) => {
              return (
                (catId && (s.categoryId === catId || String(s.categoryId) === String(catId))) ||
                String(s.categoryId || "").toLowerCase() === normSlug ||
                String(s.categoryName || "").trim().toLowerCase() === normSlug ||
                (catNameLower && String(s.categoryName || "").trim().toLowerCase() === catNameLower) ||
                String(s.slug || "").trim().toLowerCase() === normSlug
              );
            })
          )
        );

        try {
          await connectDB();
          const blogDocs = await Blog.find({ status: "Published" })
            .select("id title slug author category image summary publishedAt createdAt")
            .sort({ publishedAt: -1, createdAt: -1 })
            .limit(3)
            .lean();
          recentBlogs = JSON.parse(JSON.stringify(blogDocs || []));
        } catch {
          recentBlogs = [];
        }
      }
    } else {
      // 2. Check active Subcategory (e.g. /m-series-collection -> /faucets/m-series-collection)
      const foundSub = subcategories.find(
        (s: any) =>
          String(s.slug || "").trim().toLowerCase() === normSlug ||
          String(s.id || "").trim().toLowerCase() === normSlug ||
          String(s._id || "").trim().toLowerCase() === normSlug
      );

      if (foundSub) {
        const subSlug = String(foundSub.slug || foundSub.id || decodedSlug).trim();
        redirectTarget = `/faucets/${encodeURIComponent(subSlug)}`;
      } else {
        // 3. Check active Product by urlKey / slug / SKU / trailing SKU token
        // (e.g. /pillar-cock-rnsaf20f06 -> /faucets/{collection}/{canonical-slug})
        const foundProduct = await getPublicProductByIdentifier(decodedSlug);
        if (foundProduct) {
          redirectTarget = getProductPath(foundProduct);
        } else {
          // 3b. Recover root-level discontinued SKU URLs that have an exact active sibling
          const replacement = await findActiveReplacementProduct(decodedSlug);
          if (replacement) {
            redirectTarget = getProductPath(replacement);
          } else {
            // 4. Check published Blog slug (legacy root blog links -> /blogs/{slug})
            await connectDB();
            const escaped = escapeRegex(decodedSlug);
            const foundBlog: any = await Blog.findOne({
              status: "Published",
              $or: [
                { slug: new RegExp(`^${escaped}$`, "i") },
                { id: decodedSlug },
              ],
            })
              .select("slug id")
              .lean();

            if (foundBlog) {
              const blogSlug = String(foundBlog.slug || foundBlog.id || decodedSlug).trim();
              redirectTarget = `/blogs/${encodeURIComponent(blogSlug)}`;
            }
          }
        }
      }
    }
  } catch (err) {
    console.error("SSR [slug] resolution error:", err);
    lookupFailed = true;
  }

  if (redirectTarget) {
    permanentRedirect(redirectTarget);
  }

  if (!matchedCategory && !lookupFailed) {
    notFound();
  }

  return (
    <SlugCategoryClient
      slug={decodedSlug}
      initialCategory={matchedCategory}
      initialSubcategories={matchedSubcategories}
      initialBlogs={recentBlogs}
    />
  );
}
