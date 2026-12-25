"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import AdminHeader from "@/components/admin/AdminHeader";
import { useAdminTheme } from "@/app/admin/layout";
import { getAuthHeaders } from "@/utils/adminStore";
import { analyzeBlogSeo } from "@/lib/blogSeoAnalyzer";
import AdminButton from "@/components/admin/ui/AdminButton";
import AdminTabs from "@/components/admin/ui/AdminTabs";
import AdminStatusBadge from "@/components/admin/ui/AdminStatusBadge";
import AdminDataTable, { Column } from "@/components/admin/ui/AdminDataTable";
import {
  BookOpen,
  Newspaper,
  Plus,
  Search,
  Edit2,
  Trash2,
  RefreshCw,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  FileText,
  CheckCircle2,
  Clock,
} from "lucide-react";

interface BlogItem {
  _id: string;
  id: string;
  title: string;
  slug: string;
  author: string;
  category: string;
  image: string;
  imageAlt?: string;
  summary: string;
  content: string;
  status: "Published" | "Draft" | "Pending Review";
  publishedAt: string;
  focusKeyword?: string;
  seoTitle?: string;
  metaDescription?: string;
  canonicalUrl?: string;
  robots?: string;
  tags?: string[];
  seoScore?: number;
  readabilityScore?: number;
}

function scoreColor(score: number): string {
  if (score >= 75) return "#16A34A";
  if (score >= 50) return "#D97706";
  return "#DC2626";
}

export default function BlogsListClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { theme, toggleTheme } = useAdminTheme();
  const isDark = theme === "dark";

  const [blogs, setBlogs] = useState<BlogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [page, setPage] = useState(1);
  const perPage = 12;

  useEffect(() => {
    const tabParam = searchParams.get("tab")?.toLowerCase();
    if (tabParam === "news") {
      router.replace("/admin/news");
    }
  }, [searchParams, router]);

  const fetchBlogs = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/blogs", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setBlogs(data.blogs || []);
      }
    } catch (err) {
      console.error("Failed to load blogs:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBlogs();
  }, []);

  const handleDeleteBlog = async (item: BlogItem) => {
    if (!window.confirm(`Delete blog article "${item.title}"? This cannot be undone.`)) return;
    try {
      const res = await fetch(`/api/blogs/${item._id || item.id}`, {
        method: "DELETE",
        credentials: "include",
        headers: getAuthHeaders(),
      });
      if (res.ok) {
        fetchBlogs();
      } else {
        const d = await res.json().catch(() => null);
        alert(d?.error || "Failed to delete blog article.");
      }
    } catch {
      alert("Network error deleting blog article.");
    }
  };

  // Compute live SEO & Readability scores for every blog row (even legacy ones without stored score)
  const enrichedBlogs = useMemo(() => {
    return blogs.map((b) => {
      if (typeof b.seoScore === "number" && b.seoScore > 0 && typeof b.readabilityScore === "number") {
        return { ...b, computedSeo: b.seoScore, computedRead: b.readabilityScore };
      }
      const res = analyzeBlogSeo({
        title: b.title || "",
        seoTitle: b.seoTitle || "",
        slug: b.slug || "",
        focusKeyword: b.focusKeyword || "",
        metaDescription: b.metaDescription || "",
        summary: b.summary || "",
        contentHtml: b.content || "",
        canonicalUrl: b.canonicalUrl || "",
        robots: b.robots || "index, follow",
        publishedAt: b.publishedAt || "",
        author: b.author || "",
        category: b.category || "",
        tags: Array.isArray(b.tags) ? b.tags.join(", ") : "",
        image: b.image || "",
        imageAlt: b.imageAlt || "",
      });
      return { ...b, computedSeo: res.seoScore, computedRead: res.readabilityScore };
    });
  }, [blogs]);

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const b of blogs) {
      if (b.category) set.add(b.category);
    }
    return Array.from(set).sort();
  }, [blogs]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return enrichedBlogs.filter((b) => {
      const matchQ =
        !q ||
        b.title?.toLowerCase().includes(q) ||
        b.slug?.toLowerCase().includes(q) ||
        b.category?.toLowerCase().includes(q) ||
        b.focusKeyword?.toLowerCase().includes(q) ||
        b.author?.toLowerCase().includes(q);
      const matchCat = categoryFilter === "All" || (b.category || "") === categoryFilter;
      const matchStatus = statusFilter === "All" || (b.status || "Published") === statusFilter;
      return matchQ && matchCat && matchStatus;
    });
  }, [enrichedBlogs, searchQuery, categoryFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * perPage, safePage * perPage);

  const publishedCount = blogs.filter((b) => (b.status || "Published") === "Published").length;
  const draftCount = blogs.length - publishedCount;
  const avgSeo =
    enrichedBlogs.length > 0
      ? Math.round(
          enrichedBlogs.reduce((sum, b) => sum + (b.computedSeo || 0), 0) / enrichedBlogs.length
        )
      : 0;

  const cardBg = isDark ? "#0D1117" : "#FFFFFF";
  const border = isDark ? "#21262D" : "#E2E8F0";
  const inputBorder = isDark ? "#30363D" : "#CBD5E1";
  const inputBg = isDark ? "#0D1117" : "#FFFFFF";
  const textMain = isDark ? "#F0F6FC" : "#0F172A";
  const textMuted = isDark ? "#8B949E" : "#64748B";
  const brandBlue = "#0077B6";

  const fieldStyle: React.CSSProperties = {
    height: "40px",
    padding: "8px 12px",
    borderRadius: "8px",
    border: `1px solid ${inputBorder}`,
    background: inputBg,
    color: textMain,
    fontSize: "13.5px",
    fontFamily: "'Manrope', system-ui, sans-serif",
    outline: "none",
    boxSizing: "border-box",
  };

  const columns: Column<(typeof enrichedBlogs)[number]>[] = [
    {
      header: "Article",
      accessor: (b) => (
        <div style={{ display: "flex", alignItems: "center", gap: "12px", minWidth: "260px" }}>
          <div
            style={{
              width: "64px",
              height: "44px",
              borderRadius: "8px",
              overflow: "hidden",
              background: isDark ? "#161B22" : "#F1F5F9",
              border: `1px solid ${border}`,
              flexShrink: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {b.image ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={b.image}
                alt={b.imageAlt || b.title}
                style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
              />
            ) : (
              <BookOpen size={18} color={textMuted} />
            )}
          </div>
          <div style={{ minWidth: 0 }}>
            <Link
              href={`/admin/blogs/${encodeURIComponent(b._id || b.id)}/edit`}
              style={{
                fontWeight: 700,
                fontSize: "13.5px",
                color: textMain,
                textDecoration: "none",
                display: "block",
                lineHeight: 1.35,
              }}
            >
              {b.title}
            </Link>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                marginTop: "3px",
                flexWrap: "wrap",
              }}
            >
              <span style={{ fontSize: "11px", color: textMuted, fontFamily: "monospace" }}>
                /blogs/{b.slug}
              </span>
              {b.focusKeyword && (
                <span
                  style={{
                    fontSize: "10.5px",
                    fontWeight: 700,
                    padding: "1px 7px",
                    borderRadius: "999px",
                    background: "rgba(0, 119, 182, 0.1)",
                    color: brandBlue,
                  }}
                >
                  KW: {b.focusKeyword}
                </span>
              )}
            </div>
          </div>
        </div>
      ),
    },
    {
      header: "Category & Author",
      accessor: (b) => (
        <div style={{ fontSize: "12.5px" }}>
          <div style={{ fontWeight: 700, color: textMain }}>{b.category || "Bath Design & Care"}</div>
          <div style={{ fontSize: "11.5px", color: textMuted, marginTop: "2px" }}>
            {b.author || "RN Team"} • {b.publishedAt ? String(b.publishedAt).slice(0, 10) : "-"}
          </div>
        </div>
      ),
    },
    {
      header: "SEO & Readability",
      accessor: (b) => {
        const sCol = scoreColor(b.computedSeo);
        const rCol = scoreColor(b.computedRead);
        return (
          <div style={{ display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap" }}>
            <span
              title="Live SEO Score"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "5px",
                padding: "3px 9px",
                borderRadius: "999px",
                fontSize: "11.5px",
                fontWeight: 800,
                background: `${sCol}18`,
                color: sCol,
                border: `1px solid ${sCol}40`,
              }}
            >
              <span
                style={{
                  width: "7px",
                  height: "7px",
                  borderRadius: "50%",
                  background: sCol,
                }}
              />
              SEO {b.computedSeo}
            </span>
            <span
              title="Live Readability Score"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "5px",
                padding: "3px 9px",
                borderRadius: "999px",
                fontSize: "11.5px",
                fontWeight: 800,
                background: `${rCol}18`,
                color: rCol,
                border: `1px solid ${rCol}40`,
              }}
            >
              <span
                style={{
                  width: "7px",
                  height: "7px",
                  borderRadius: "50%",
                  background: rCol,
                }}
              />
              Read {b.computedRead}
            </span>
          </div>
        );
      },
    },
    {
      header: "Status",
      accessor: (b) => (
        <AdminStatusBadge
          status={b.status || "Published"}
          variant={
            (b.status || "Published") === "Published"
              ? "success"
              : b.status === "Pending Review"
              ? "warning"
              : "neutral"
          }
          isDark={isDark}
        />
      ),
    },
    {
      header: "Actions",
      align: "right",
      accessor: (b) => (
        <div style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
          <a
            href={`/blogs/${encodeURIComponent(b.slug || b.id)}`}
            target="_blank"
            rel="noopener noreferrer"
            title="View Live Article"
            style={{
              height: "30px",
              width: "30px",
              borderRadius: "6px",
              border: `1px solid ${border}`,
              background: cardBg,
              color: textMuted,
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              textDecoration: "none",
            }}
          >
            <ExternalLink size={13} />
          </a>
          <AdminButton
            variant="secondary"
            size="sm"
            icon={<Edit2 size={13} />}
            isDark={isDark}
            onClick={() => router.push(`/admin/blogs/${encodeURIComponent(b._id || b.id)}/edit`)}
          >
            Edit SEO
          </AdminButton>
          <button
            type="button"
            onClick={() => handleDeleteBlog(b)}
            title="Delete blog article"
            style={{
              height: "30px",
              width: "30px",
              borderRadius: "6px",
              border: "1px solid rgba(239, 68, 68, 0.3)",
              background: "rgba(239, 68, 68, 0.08)",
              color: "#DC2626",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
            }}
          >
            <Trash2 size={13} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
      <AdminHeader
        title="Blogs & SEO Content Studio"
        subtitle="Create, optimize, and publish SEO-ready bathware articles with live Yoast-grade scoring & schema."
        onRefresh={fetchBlogs}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      <main
        style={{
          padding: "24px 28px 40px",
          maxWidth: "1440px",
          margin: "0 auto",
          width: "100%",
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
          gap: "20px",
        }}
      >
        {/* Top KPI Strip */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
            gap: "14px",
          }}
        >
          {[
            {
              label: "Total Blog Articles",
              value: blogs.length,
              sub: `${categories.length} Categories`,
              icon: <FileText size={19} />,
              color: "#0077B6",
            },
            {
              label: "Published Live",
              value: publishedCount,
              sub: "Indexed on rnvalves.com/blogs",
              icon: <CheckCircle2 size={19} />,
              color: "#16A34A",
            },
            {
              label: "Drafts & Review",
              value: draftCount,
              sub: "Unpublished works in progress",
              icon: <Clock size={19} />,
              color: "#D97706",
            },
            {
              label: "Average SEO Score",
              value: `${avgSeo}/100`,
              sub: avgSeo >= 75 ? "Strong search health" : "Open articles to boost SEO",
              icon: <Sparkles size={19} />,
              color: scoreColor(avgSeo),
            },
          ].map((stat) => (
            <div
              key={stat.label}
              style={{
                background: cardBg,
                border: `1px solid ${border}`,
                borderRadius: "12px",
                padding: "16px 18px",
                display: "flex",
                alignItems: "center",
                gap: "14px",
                boxShadow: isDark ? "none" : "0 1px 3px rgba(15, 23, 42, 0.04)",
              }}
            >
              <div
                style={{
                  width: "42px",
                  height: "42px",
                  borderRadius: "10px",
                  background: `${stat.color}18`,
                  color: stat.color,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                {stat.icon}
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: "12px", fontWeight: 600, color: textMuted }}>
                  {stat.label}
                </div>
                <div style={{ fontSize: "22px", fontWeight: 800, color: textMain, lineHeight: 1.2 }}>
                  {stat.value}
                </div>
                <div style={{ fontSize: "11px", color: textMuted, marginTop: "2px" }}>
                  {stat.sub}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Tabs + Full-Page Create Action */}
        <AdminTabs
          isDark={isDark}
          activeTab="blogs"
          onChange={(t) => {
            if (t === "news") router.push("/admin/news");
          }}
          tabs={[
            { id: "blogs", label: "Blog Articles", count: blogs.length, icon: <BookOpen size={16} /> },
            { id: "news", label: "News & Press", icon: <Newspaper size={16} /> },
          ]}
          rightAction={
            <AdminButton
              variant="primary"
              size="md"
              icon={<Plus size={15} />}
              isDark={isDark}
              onClick={() => router.push("/admin/blogs/create")}
            >
              Create New Article
            </AdminButton>
          }
        />

        {/* Filters */}
        <div
          style={{
            background: cardBg,
            border: `1px solid ${border}`,
            borderRadius: "12px",
            padding: "14px 16px",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            gap: "12px",
          }}
        >
          <div style={{ position: "relative", flex: "1 1 260px" }}>
            <Search
              size={15}
              style={{
                position: "absolute",
                left: "12px",
                top: "50%",
                transform: "translateY(-50%)",
                color: textMuted,
              }}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search articles by title, slug, focus keyword, category, or author..."
              style={{ ...fieldStyle, width: "100%", paddingLeft: "36px" }}
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setPage(1);
            }}
            style={{ ...fieldStyle, minWidth: "180px" }}
          >
            <option value="All">All Categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            style={{ ...fieldStyle, minWidth: "140px" }}
          >
            <option value="All">All Status</option>
            <option value="Published">Published</option>
            <option value="Draft">Draft</option>
            <option value="Pending Review">Pending Review</option>
          </select>

          <AdminButton
            variant="icon"
            size="md"
            icon={<RefreshCw size={15} />}
            isDark={isDark}
            onClick={fetchBlogs}
            title="Refresh blogs"
          />
        </div>

        {/* Table */}
        <AdminDataTable
          isDark={isDark}
          loading={loading}
          columns={columns}
          data={paginated}
          keyExtractor={(b) => b._id || b.id}
        />

        {/* Pagination */}
        {totalPages > 1 && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "10px 4px",
              fontSize: "13px",
              color: textMuted,
            }}
          >
            <span>
              Showing {(safePage - 1) * perPage + 1}–{Math.min(safePage * perPage, filtered.length)} of{" "}
              {filtered.length} articles
            </span>
            <div style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                style={{
                  height: "34px",
                  padding: "0 12px",
                  borderRadius: "7px",
                  border: `1px solid ${inputBorder}`,
                  background: cardBg,
                  color: textMain,
                  fontWeight: 700,
                  cursor: safePage <= 1 ? "not-allowed" : "pointer",
                  opacity: safePage <= 1 ? 0.5 : 1,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "4px",
                }}
              >
                <ChevronLeft size={14} /> Prev
              </button>
              <span style={{ fontWeight: 700, color: textMain }}>
                Page {safePage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                style={{
                  height: "34px",
                  padding: "0 12px",
                  borderRadius: "7px",
                  border: `1px solid ${inputBorder}`,
                  background: cardBg,
                  color: textMain,
                  fontWeight: 700,
                  cursor: safePage >= totalPages ? "not-allowed" : "pointer",
                  opacity: safePage >= totalPages ? 0.5 : 1,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "4px",
                }}
              >
                Next <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
