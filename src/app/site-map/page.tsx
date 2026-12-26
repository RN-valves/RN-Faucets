import type { Metadata } from "next";
import Link from "next/link";
import { connectDB } from "@/lib/mongodb";
import Blog from "@/models/Blog";
import {
  getPublicCategoriesCached,
  getPublicSubcategoriesCached,
} from "@/lib/catalogueData";
import Header from "@/components/Header";
import FooterSection from "@/components/FooterSection";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Sitemap | RN Valves & Faucets",
  description:
    "Browse the complete directory of RN Valves & Faucets product categories, collections, bathware guides, and company pages.",
  alternates: {
    canonical: "https://rnvalves.com/site-map",
  },
  openGraph: {
    title: "Sitemap | RN Valves & Faucets",
    description:
      "Browse the complete directory of RN Valves & Faucets product categories, collections, bathware guides, and company pages.",
    url: "https://rnvalves.com/site-map",
  },
};

const CORE_PAGES = [
  { label: "Home", href: "/" },
  { label: "All Faucets & Bath Fittings", href: "/faucets" },
  { label: "Browse All Products", href: "/faucets/all" },
  { label: "About Us", href: "/about-us" },
  { label: "Quality Assurance", href: "/quality" },
  { label: "Research & Development", href: "/r-and-d" },
  { label: "Catalogues", href: "/catalogues" },
  { label: "Blogs & Bathware Insights", href: "/blogs" },
  { label: "Store Locator", href: "/store-locator" },
  { label: "Become a Dealer", href: "/business-user-registration" },
  { label: "Retail Registration", href: "/retail-user-registration" },
  { label: "Enquire Now", href: "/enquire-now" },
  { label: "Contact Us", href: "/contact-us" },
  { label: "Certificates", href: "/certificates" },
  { label: "Career", href: "/career" },
  { label: "Corporate Social Responsibility", href: "/corporate-social-responsibility" },
  { label: "Warranty Policy", href: "/warranty-policy" },
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Return & Refund Policy", href: "/return-refund-policy" },
  { label: "Terms & Conditions", href: "/terms-conditions" },
];

export default async function HtmlSitemapPage() {
  let categories: any[] = [];
  let subcategories: any[] = [];
  let blogs: any[] = [];

  try {
    const [catsCached, subsCached] = await Promise.all([
      getPublicCategoriesCached(),
      getPublicSubcategoriesCached(),
    ]);
    categories = Array.isArray(catsCached?.data) ? catsCached.data : [];
    subcategories = Array.isArray(subsCached?.data) ? subsCached.data : [];

    await connectDB();
    blogs = await Blog.find({
      status: "Published",
      robots: { $not: /noindex/i },
    })
      .select("title slug publishedAt")
      .sort({ publishedAt: -1, createdAt: -1 })
      .lean();
  } catch (err) {
    console.error("HTML sitemap load error:", err);
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        width: "100%",
        backgroundColor: "#ffffff",
        fontFamily: "'Manrope', system-ui, -apple-system, sans-serif",
      }}
    >
      <Header />
      <section
        data-header-theme="light"
        style={{
          maxWidth: "1200px",
          margin: "0 auto",
          padding: "136px clamp(16px, 4vw, 48px) 84px",
        }}
      >
        <p
          style={{
            fontSize: "12px",
            fontWeight: 700,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: "#0077B6",
            marginBottom: "8px",
          }}
        >
          Site Directory
        </p>
        <h1
          style={{
            fontSize: "clamp(28px, 3.6vw, 40px)",
            fontWeight: 800,
            color: "#0f172a",
            margin: "0 0 12px 0",
            letterSpacing: "-0.02em",
          }}
        >
          RN Valves &amp; Faucets Sitemap
        </h1>
        <p
          style={{
            fontSize: "15px",
            color: "#475569",
            maxWidth: "680px",
            lineHeight: 1.65,
            margin: "0 0 42px 0",
          }}
        >
          Quick links to every product category, bath fittings collection, technical guide, and
          company page across rnvalves.com.
        </p>

        {/* Core Pages */}
        <div style={{ marginBottom: "48px" }}>
          <h2
            style={{
              fontSize: "20px",
              fontWeight: 700,
              color: "#0f172a",
              margin: "0 0 16px 0",
              paddingBottom: "10px",
              borderBottom: "1px solid #e2e8f0",
            }}
          >
            Main Pages
          </h2>
          <ul
            style={{
              listStyle: "none",
              padding: 0,
              margin: 0,
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
              gap: "10px 24px",
            }}
          >
            {CORE_PAGES.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  style={{
                    color: "#0369a1",
                    fontSize: "14px",
                    fontWeight: 600,
                    textDecoration: "none",
                  }}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Product Categories */}
        {categories.length > 0 && (
          <div style={{ marginBottom: "48px" }}>
            <h2
              style={{
                fontSize: "20px",
                fontWeight: 700,
                color: "#0f172a",
                margin: "0 0 16px 0",
                paddingBottom: "10px",
                borderBottom: "1px solid #e2e8f0",
              }}
            >
              Product Categories ({categories.length})
            </h2>
            <ul
              style={{
                listStyle: "none",
                padding: 0,
                margin: 0,
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
                gap: "12px 24px",
              }}
            >
              {categories
                .filter((c) => Boolean(String(c.slug || "").trim()))
                .map((cat) => {
                  const slug = String(cat.slug).trim();
                  return (
                    <li key={cat.id || slug} style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                      <Link
                        href={`/${encodeURIComponent(slug)}`}
                        style={{
                          color: "#0f172a",
                          fontSize: "14.5px",
                          fontWeight: 700,
                          textDecoration: "none",
                        }}
                      >
                        {cat.name}
                      </Link>
                      <Link
                        href={`/faucets/${encodeURIComponent(slug)}`}
                        style={{
                          color: "#0369a1",
                          fontSize: "13px",
                          fontWeight: 500,
                          textDecoration: "none",
                        }}
                      >
                        Browse all {cat.name} products →
                      </Link>
                    </li>
                  );
                })}
            </ul>
          </div>
        )}

        {/* Collections / Subcategories */}
        {subcategories.length > 0 && (
          <div style={{ marginBottom: "48px" }}>
            <h2
              style={{
                fontSize: "20px",
                fontWeight: 700,
                color: "#0f172a",
                margin: "0 0 16px 0",
                paddingBottom: "10px",
                borderBottom: "1px solid #e2e8f0",
              }}
            >
              Collections &amp; Subcategories ({subcategories.length})
            </h2>
            <ul
              style={{
                listStyle: "none",
                padding: 0,
                margin: 0,
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
                gap: "10px 24px",
              }}
            >
              {subcategories
                .filter((s) => Boolean(String(s.slug || "").trim()))
                .map((sub) => {
                  const slug = String(sub.slug).trim();
                  return (
                    <li key={sub.id || slug}>
                      <Link
                        href={`/faucets/${encodeURIComponent(slug)}`}
                        style={{
                          color: "#0369a1",
                          fontSize: "14px",
                          fontWeight: 500,
                          textDecoration: "none",
                        }}
                      >
                        {sub.name}
                      </Link>
                    </li>
                  );
                })}
            </ul>
          </div>
        )}

        {/* Published Blogs */}
        {blogs.length > 0 && (
          <div>
            <h2
              style={{
                fontSize: "20px",
                fontWeight: 700,
                color: "#0f172a",
                margin: "0 0 16px 0",
                paddingBottom: "10px",
                borderBottom: "1px solid #e2e8f0",
              }}
            >
              Blogs &amp; Guides ({blogs.length})
            </h2>
            <ul
              style={{
                listStyle: "none",
                padding: 0,
                margin: 0,
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
                gap: "10px 24px",
              }}
            >
              {blogs
                .filter((b) => Boolean(String(b.slug || "").trim()))
                .map((blog) => {
                  const slug = String(blog.slug).trim();
                  return (
                    <li key={slug}>
                      <Link
                        href={`/blogs/${encodeURIComponent(slug)}`}
                        style={{
                          color: "#0369a1",
                          fontSize: "14px",
                          fontWeight: 500,
                          textDecoration: "none",
                        }}
                      >
                        {blog.title}
                      </Link>
                    </li>
                  );
                })}
            </ul>
          </div>
        )}
      </section>
      <FooterSection />
    </main>
  );
}
