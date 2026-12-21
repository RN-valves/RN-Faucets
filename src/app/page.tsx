import type { Metadata } from "next";
import { connectDB } from "@/lib/mongodb";
import HomeSetting from "@/models/HomeSetting";
import Category from "@/models/Category";
import Product from "@/models/Product";
import Blog from "@/models/Blog";
import HomeClient from "@/components/home/HomeClient";
import { getOrSetCache } from "@/lib/redis";

export const revalidate = 300; // ISR + Redis/L1 Memory Cache (5 minutes)

export const metadata: Metadata = {
  title: "RN Valves & Faucets | Trusted Bath Fittings Since 2000",
  description:
    "26 years, 5,000+ dealers, one promise: Built for Long Life. PTMT & CP faucets, showers, health faucets, valves and accessories under one roof.",
  alternates: {
    canonical: "https://rnvalves.com",
  },
  keywords: [
    "PTMT Taps Manufacturer",
    "CP Faucets",
    "Bathroom Fittings India",
    "Overhead Showers",
    "Health Faucets",
    "Sensor Faucets",
    "Plumbing Valves",
    "RN Valves & Faucets",
  ],
  openGraph: {
    title: "RN Valves & Faucets | Trusted Bath Fittings Since 2000",
    description:
      "26 years, 5,000+ dealers, one promise: Built for Long Life. PTMT & CP faucets, showers, health faucets, valves and accessories under one roof.",
    url: "https://rnvalves.com",
    siteName: "RN Valves & Faucets",
    images: [
      {
        url: "/apple-touch-icon.png?v=4",
        width: 1200,
        height: 630,
        alt: "RN Valves & Faucets",
      },
    ],
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    site: "@RNValves",
    creator: "@RNValves",
    title: "RN Valves & Faucets | Trusted Bath Fittings Since 2000",
    description:
      "26 years, 5,000+ dealers, one promise: Built for Long Life. PTMT & CP faucets, showers, health faucets, valves and accessories under one roof.",
    images: ["/apple-touch-icon.png?v=4"],
  },
};

export default async function Home() {
  let initialHomeSetting: any = null;
  let initialCategories: any[] = [];
  let initialProducts: any[] = [];
  let initialBlogs: any[] = [];

  try {
    const { data } = await getOrSetCache(
      "rn:home:ssr-bundle:v5",
      300,
      async () => {
        await connectDB();

        const [settingRes, catRes, prodRes, blogRes] = await Promise.allSettled([
          HomeSetting.findOne().lean(),
          Category.find({
            status: { $ne: "Inactive" },
            isVisibleWebsite: { $ne: false },
            isVisible: { $ne: false },
          }).lean(),
          Product.aggregate([
            {
              $match: {
                status: { $ne: "Inactive" },
                isVisibleWebsite: { $ne: false },
                isVisible: { $ne: false },
                image: { $exists: true, $nin: ["", null] },
              },
            },
            { $sort: { isFeatured: -1, newArrival: -1, _id: 1 } },
            {
              $group: {
                _id: {
                  category: "$category",
                  subcategoryName: "$subcategoryName",
                },
                items: {
                  $push: {
                    _id: "$_id",
                    id: "$id",
                    code: "$code",
                    skuCode: "$skuCode",
                    name: "$name",
                    image: "$image",
                    gallery: "$gallery",
                    price: "$price",
                    inMrp: "$inMrp",
                    inSelling: "$inSelling",
                    size: "$size",
                    article: "$article",
                    colorName: "$colorName",
                    category: "$category",
                    categoryId: "$categoryId",
                    subcategoryName: "$subcategoryName",
                    subcategoryId: "$subcategoryId",
                    isFeatured: "$isFeatured",
                    newArrival: "$newArrival",
                    status: "$status",
                    isVisibleWebsite: "$isVisibleWebsite",
                  },
                },
              },
            },
            {
              $project: {
                items: {
                  $slice: [
                    "$items",
                    {
                      $cond: [
                        {
                          $regexMatch: {
                            input: { $ifNull: ["$_id.subcategoryName", ""] },
                            regex: /brass/i,
                          },
                        },
                        40,
                        5,
                      ],
                    },
                  ],
                },
              },
            },
          ]),
          Blog.find({ status: "Published" })
            .select("-content")
            .sort({ publishedAt: -1, createdAt: -1 })
            .limit(6)
            .lean(),
        ]);

        const rawCategories =
          catRes.status === "fulfilled" && Array.isArray(catRes.value)
            ? [...catRes.value]
            : [];
        const sortedCategories = rawCategories.sort((a: any, b: any) => {
          const orderA = Number(a.displayOrder) > 0 ? Number(a.displayOrder) : 999999;
          const orderB = Number(b.displayOrder) > 0 ? Number(b.displayOrder) : 999999;
          if (orderA !== orderB) return orderA - orderB;
          return 0;
        });

        const diverseProducts =
          prodRes.status === "fulfilled" && Array.isArray(prodRes.value)
            ? prodRes.value.flatMap((group: any) => (Array.isArray(group?.items) ? group.items : []))
            : [];

        return {
          homeSetting:
            settingRes.status === "fulfilled" && settingRes.value
              ? JSON.parse(JSON.stringify(settingRes.value))
              : null,
          categories: JSON.parse(JSON.stringify(sortedCategories)),
          products: diverseProducts.length > 0 ? JSON.parse(JSON.stringify(diverseProducts)) : [],
          blogs:
            blogRes.status === "fulfilled" && blogRes.value?.length
              ? JSON.parse(JSON.stringify(blogRes.value))
              : [],
        };
      },
      120
    );

    if (data) {
      initialHomeSetting = data.homeSetting;
      initialCategories = data.categories || [];
      initialProducts = data.products || [];
      initialBlogs = data.blogs || [];
    }
  } catch (err) {
    console.error("Database connection error in Home page:", err);
  }

  return (
    <HomeClient
      initialHomeSetting={initialHomeSetting}
      initialCategories={initialCategories}
      initialProducts={initialProducts}
      initialBlogs={initialBlogs}
    />
  );
}
