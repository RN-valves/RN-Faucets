import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { connectDB } from "@/lib/mongodb";
import Category from "@/models/Category";
import Subcategory from "@/models/Subcategory";
import Product from "@/models/Product";
import CategoryClient from "@/components/catalogue/CategoryClient";
import { getPublicCategoriesCached, getPublicSubcategoriesCached } from "@/lib/catalogueData";
import { getOrSetCache } from "@/lib/redis";
import { slugifyUrlSegment } from "@/lib/productUrl";

export const revalidate = 300; // ISR: Pre-render and cache for 5 minutes

const PRODUCT_SELECT_FIELDS =
  "id code skuCode urlKey name image price originalPrice inMrp inSelling inV1Mrp in_v1_mrp v1_mrp size article colorName category categoryId categoryName categorySlug subcategory subcategoryId subcategoryName subcategorySlug collectionName series slug displayOrder createdAt";

async function resolveCategoryMetaFromCache(category: string) {
  const [catsCached, subsCached] = await Promise.all([
    getPublicCategoriesCached(),
    getPublicSubcategoriesCached(),
  ]);
  const categories = Array.isArray(catsCached?.data) ? catsCached.data : [];
  const subcategories = Array.isArray(subsCached?.data) ? subsCached.data : [];
  const norm = (category || "").trim().toLowerCase();

  const activeSub =
    norm && norm !== "all"
      ? subcategories.find(
          (s: any) =>
            String(s.slug || "").toLowerCase() === norm ||
            String(s.id || "").toLowerCase() === norm ||
            String(s._id || "").toLowerCase() === norm ||
            slugifyUrlSegment(s.name, "") === norm
        ) || null
      : null;

  const activeCat =
    !activeSub && norm && norm !== "all"
      ? categories.find(
          (c: any) =>
            String(c.slug || "").toLowerCase() === norm ||
            String(c.id || "").toLowerCase() === norm ||
            String(c._id || "").toLowerCase() === norm ||
            slugifyUrlSegment(c.name, "") === norm
        ) || null
      : null;

  return { categories, subcategories, activeSub, activeCat };
}

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ category: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<Metadata> {
  const { category } = await params;
  const sp = await searchParams;
  const hasNoindexQuery = Boolean(
    sp &&
      (sp.search !== undefined ||
        sp.q !== undefined ||
        sp._token !== undefined)
  );
  let name = category.charAt(0).toUpperCase() + category.slice(1).replace(/-/g, " ");
  let description =
    "Explore our premium faucets, bathroom fittings, and sanitaryware collection at RN Valves & Faucets.";
  let imageUrl = "/apple-touch-icon.png?v=4";

  let canonicalSlug = category;

  try {
    const { activeSub, activeCat } = await resolveCategoryMetaFromCache(category);
    if (activeSub) {
      name = activeSub.name || name;
      description = activeSub.description || description;
      imageUrl = activeSub.banner || activeSub.image || imageUrl;
      if (activeSub.slug) canonicalSlug = String(activeSub.slug).trim();
    } else if (activeCat) {
      name = activeCat.name || name;
      description = activeCat.description || description;
      imageUrl = activeCat.banner || activeCat.image || imageUrl;
      if (activeCat.slug) canonicalSlug = String(activeCat.slug).trim();
    }
  } catch (err) {
    console.error("Failed to generate category metadata:", err);
  }

  const canonicalUrl = `https://rnvalves.com/faucets/${encodeURIComponent(canonicalSlug)}`;

  // Avoid conflicting noindex + canonical on filtered/search query URLs (?search=, ?q=, ?_token=)
  if (hasNoindexQuery) {
    return {
      title: `${name} | RN Valves & Faucets`,
      description,
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  return {
    title: `${name} | RN Valves & Faucets`,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: `${name} | RN Valves & Faucets`,
      description,
      url: canonicalUrl,
      images: [imageUrl],
    },
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;

  let initialCategoryData: any = null;
  let initialProducts: any[] = [];
  let initialCategories: any[] = [];
  let initialSubcategories: any[] = [];
  let redirectToSlug: string | null = null;
  let shouldReturnNotFound = false;

  const decodedCategory = decodeURIComponent(category || "").trim();
  const normCategory = decodedCategory.toLowerCase();

  try {
    const cacheKey = `rn:catalogue:category-page:v5:${normCategory || "all"}`;
    const { data } = await getOrSetCache(
      cacheKey,
      300,
      async () => {
        const { categories, subcategories, activeSub, activeCat } =
          await resolveCategoryMetaFromCache(decodedCategory);

        const resolvedCategoryData = activeSub || activeCat || null;

        await connectDB();

        const baseFilter: any = {
          status: { $nin: ["Inactive", "InActive", "inactive"] },
          isVisibleWebsite: { $ne: false },
          isVisible: { $ne: false },
        };

        let prodDocs: any[] = [];

        if (!category || category === "all") {
          prodDocs = await Product.find(baseFilter)
            .select(PRODUCT_SELECT_FIELDS)
            .sort({ displayOrder: 1, createdAt: -1 })
            .limit(600)
            .lean();
        } else if (activeSub) {
          // Fast indexed query first (uses subcategoryId / subcategoryName indexes)
          const indexedOr: any[] = [];
          if (activeSub.id) indexedOr.push({ subcategoryId: String(activeSub.id) });
          if (activeSub._id) indexedOr.push({ subcategoryId: String(activeSub._id) });
          if (activeSub.name) indexedOr.push({ subcategoryName: activeSub.name });

          if (indexedOr.length > 0) {
            prodDocs = await Product.find({ ...baseFilter, $or: indexedOr })
              .select(PRODUCT_SELECT_FIELDS)
              .sort({ displayOrder: 1, createdAt: -1 })
              .limit(600)
              .lean();
          }

          if (prodDocs.length === 0) {
            const subNameEscaped = (activeSub.name || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
            const subSlugEscaped = (activeSub.slug || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
            prodDocs = await Product.find({
              ...baseFilter,
              $or: [
                { subcategory: activeSub.name },
                { subcategory: activeSub.slug },
                { subcategoryName: { $regex: `^${subNameEscaped}$`, $options: "i" } },
                { subcategoryName: { $regex: `^${subSlugEscaped.replace(/-/g, " ")}$`, $options: "i" } },
                { subcategorySlug: activeSub.slug },
                { collectionName: { $regex: `^${subNameEscaped}$`, $options: "i" } },
                { series: { $regex: `^${subNameEscaped}$`, $options: "i" } },
              ],
            })
              .select(PRODUCT_SELECT_FIELDS)
              .sort({ displayOrder: 1, createdAt: -1 })
              .limit(600)
              .lean();
          }
        } else if (activeCat) {
          // Collect all child subcategories belonging to this category so renamed categories
          // (e.g. "Health Faucets & Hygiene" whose products still carry "Jet Spray,Health Faucets & Hygiene")
          // always return all of their active products instead of an empty Soft 404 page.
          const catIds = [activeCat.id, activeCat._id]
            .filter(Boolean)
            .map((v) => String(v).trim());
          const catNameLower = String(activeCat.name || "").trim().toLowerCase();
          const childSubs = subcategories.filter((s: any) => {
            const sCatId = String(s.categoryId || "").trim();
            const sCatName = String(s.categoryName || "").trim().toLowerCase();
            return (
              (sCatId && catIds.includes(sCatId)) ||
              (catNameLower && sCatName === catNameLower)
            );
          });
          const childSubIds = Array.from(
            new Set(
              childSubs
                .flatMap((s: any) => [s.id, s._id])
                .filter(Boolean)
                .map((v) => String(v).trim())
            )
          );
          const childSubNames = Array.from(
            new Set(
              childSubs
                .map((s: any) => String(s.name || "").trim())
                .filter(Boolean)
            )
          );

          const catOrConditions: any[] = [{ category: activeCat.name }];
          if (activeCat.slug) catOrConditions.push({ categorySlug: activeCat.slug });
          if (activeCat.id || activeCat._id) {
            catOrConditions.push({ categoryId: String(activeCat.id || activeCat._id) });
          }
          if (childSubIds.length > 0) {
            catOrConditions.push({ subcategoryId: { $in: childSubIds } });
          }
          if (childSubNames.length > 0) {
            catOrConditions.push({ subcategoryName: { $in: childSubNames } });
          }

          prodDocs = await Product.find({
            ...baseFilter,
            $or: catOrConditions,
          })
            .select(PRODUCT_SELECT_FIELDS)
            .sort({ displayOrder: 1, createdAt: -1 })
            .limit(600)
            .lean();

          if (prodDocs.length === 0) {
            const catNameEscaped = (activeCat.name || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
            const catSlugEscaped = (activeCat.slug || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
            prodDocs = await Product.find({
              ...baseFilter,
              $or: [
                { category: { $regex: `^${catNameEscaped}$`, $options: "i" } },
                { category: { $regex: `^${catSlugEscaped.replace(/-/g, " ")}$`, $options: "i" } },
                { categorySlug: activeCat.slug },
                { categoryId: String(activeCat.id || activeCat._id) },
                { categoryName: activeCat.name },
              ],
            })
              .select(PRODUCT_SELECT_FIELDS)
              .sort({ displayOrder: 1, createdAt: -1 })
              .limit(600)
              .lean();
          }
        } else {
          // Check if this slug belongs to an explicitly Inactive or Hidden subcategory/category
          const [inactiveSub, inactiveCat] = await Promise.all([
            Subcategory.findOne({ $or: [{ slug: category }, { id: category }] }).select("_id").lean(),
            Category.findOne({ $or: [{ slug: category }, { id: category }] }).select("_id").lean(),
          ]);

          if (!inactiveSub && !inactiveCat) {
            const rawEscaped = category.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
            const normEscaped = category.replace(/-/g, " ").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
            prodDocs = await Product.find({
              ...baseFilter,
              $or: [
                { subcategorySlug: category },
                { categorySlug: category },
                { subcategoryId: category },
                { categoryId: category },
                { subcategoryName: { $regex: `^${normEscaped}$`, $options: "i" } },
                { category: { $regex: `^${normEscaped}$`, $options: "i" } },
                { subcategoryName: { $regex: `^${rawEscaped}$`, $options: "i" } },
              ],
            })
              .select(PRODUCT_SELECT_FIELDS)
              .sort({ displayOrder: 1, createdAt: -1 })
              .limit(600)
              .lean();
          }
        }

        const serializedProducts = Array.isArray(prodDocs)
          ? prodDocs.map((doc: any) => ({
              ...doc,
              _id: doc._id ? String(doc._id) : undefined,
              createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : undefined,
            }))
          : [];

        const parentCatId = activeSub?.categoryId || activeCat?.id || "";
        const parentCatName = (
          activeSub?.categoryName ||
          activeCat?.name ||
          serializedProducts[0]?.category ||
          ""
        )
          .toString()
          .toLowerCase()
          .trim();

        let resolvedSubcategories = subcategories;
        if (parentCatId || parentCatName) {
          const filteredSubs = subcategories.filter((s: any) => {
            if (parentCatId && String(s.categoryId) === String(parentCatId)) return true;
            if (
              parentCatName &&
              s.categoryName &&
              String(s.categoryName).toLowerCase().trim() === parentCatName
            ) {
              return true;
            }
            return false;
          });
          resolvedSubcategories = filteredSubs.length > 0 ? filteredSubs : subcategories;
        }

        return {
          initialCategoryData: resolvedCategoryData
            ? JSON.parse(JSON.stringify(resolvedCategoryData))
            : null,
          initialProducts: serializedProducts,
          initialCategories: categories,
          initialSubcategories: resolvedSubcategories,
        };
      },
      120
    );

    if (data) {
      initialCategoryData = data.initialCategoryData;
      initialProducts = data.initialProducts;
      initialCategories = data.initialCategories;
      initialSubcategories = data.initialSubcategories;

      // Redirect numeric IDs or non-canonical casing (e.g. /faucets/24 -> /faucets/vita-collection)
      const resolvedSlug = String(initialCategoryData?.slug || "").trim();
      if (
        normCategory &&
        normCategory !== "all" &&
        resolvedSlug &&
        normCategory !== resolvedSlug.toLowerCase()
      ) {
        redirectToSlug = resolvedSlug;
      }

      // Return true HTTP 404 (not Soft 404) when an unknown/inactive category slug has no data or products
      if (
        normCategory &&
        normCategory !== "all" &&
        !initialCategoryData &&
        (!Array.isArray(initialProducts) || initialProducts.length === 0)
      ) {
        shouldReturnNotFound = true;
      }
    }
  } catch (err) {
    console.error("SSR CategoryPage error:", err);
  }

  if (redirectToSlug) {
    permanentRedirect(`/faucets/${encodeURIComponent(redirectToSlug)}`);
  }

  if (shouldReturnNotFound) {
    notFound();
  }

  return (
    <CategoryClient
      category={category}
      initialCategoryData={initialCategoryData}
      initialProducts={initialProducts}
      initialCategories={initialCategories}
      initialSubcategories={initialSubcategories}
    />
  );
}
