"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import AdminHeader from "@/components/admin/AdminHeader";
import { useAdminTheme } from "@/app/admin/layout";
import { getAuthHeaders, uploadFileToR2 } from "@/utils/adminStore";
import {
  analyzeBlogSeo,
  slugifyBlogText,
  type CheckSeverity,
  type SeoCheckItem,
} from "@/lib/blogSeoAnalyzer";
import {
  ArrowLeft,
  Save,
  Copy,
  Check,
  ExternalLink,
  Upload,
  Link2,
  Unlink,
  Pencil,
  X,
  Image as ImageIcon,
  Code2,
  Eye,
  Bold,
  Italic,
  Underline,
  List,
  ListOrdered,
  Quote,
  Undo2,
  Redo2,
  Smartphone,
  Monitor,
  Globe,
  Share2,
  Sparkles,
  FileCode2,
  BookOpen,
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Trash2,
  RotateCcw,
} from "lucide-react";

export interface BlogEditorInitialData {
  _id?: string;
  id?: string;
  title?: string;
  slug?: string;
  author?: string;
  category?: string;
  image?: string;
  imageAlt?: string;
  summary?: string;
  content?: string;
  status?: "Published" | "Draft" | "Pending Review";
  publishedAt?: string;
  focusKeyword?: string;
  seoTitle?: string;
  metaDescription?: string;
  canonicalUrl?: string;
  robots?: string;
  tags?: string[] | string;
}

interface BlogSeoEditorProps {
  mode: "create" | "edit";
  initialBlog?: BlogEditorInitialData | null;
}

const BLOG_CATEGORIES = [
  "Bath Design & Care",
  "Kitchen & Plumbing Guides",
  "PTMT & Polymer Innovation",
  "Bathroom Luxury Trends",
  "Product Maintenance & Tips",
  "Architect & Dealer Insights",
  "Company & Quality",
];

const QUICK_INTERNAL_LINKS = [
  { label: "PTMT Faucets", href: "/faucets/ptmt-taps-or-faucets" },
  { label: "CP Faucets", href: "/faucets/cp-faucets" },
  { label: "Showers", href: "/faucets/showers" },
  { label: "Quality Assurance", href: "/quality" },
  { label: "Become a Dealer", href: "/business-user-registration" },
];

const ALLOWED_PASTE_TAGS = new Set([
  "P",
  "H2",
  "H3",
  "H4",
  "A",
  "UL",
  "OL",
  "LI",
  "B",
  "STRONG",
  "I",
  "EM",
  "U",
  "BR",
  "IMG",
  "BLOCKQUOTE",
  "TABLE",
  "THEAD",
  "TBODY",
  "TR",
  "TH",
  "TD",
]);

function escapeHtmlStr(str: string): string {
  return str.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c] || c));
}

function sanitizePastedNode(node: ChildNode): string {
  if (node.nodeType === 3) return escapeHtmlStr(node.textContent || "");
  if (node.nodeType !== 1) return "";
  const el = node as HTMLElement;
  const tag = el.tagName.toUpperCase();
  if (/^(SCRIPT|STYLE|META|TITLE|IFRAME|OBJECT)$/.test(tag)) return "";
  const inner = Array.from(el.childNodes).map(sanitizePastedNode).join("");
  if (!ALLOWED_PASTE_TAGS.has(tag)) return inner;
  const lower = tag.toLowerCase();
  let attrs = "";
  if (tag === "A") {
    const href = el.getAttribute("href") || "";
    if (!/^(https?:\/\/|\/)/i.test(href)) return inner;
    attrs = ` href="${escapeHtmlStr(href)}"`;
  } else if (tag === "IMG") {
    const src = el.getAttribute("src") || "";
    if (!/^(https?:|\/|data:image\/)/i.test(src)) return "";
    attrs = ` src="${escapeHtmlStr(src)}" alt="${escapeHtmlStr(el.getAttribute("alt") || "")}"`;
  }
  if (tag === "IMG" || tag === "BR") return `<${lower}${attrs} />`;
  return `<${lower}${attrs}>${inner}</${lower}>`;
}

function scoreColor(score: number): string {
  if (score >= 75) return "#16A34A";
  if (score >= 50) return "#D97706";
  return "#DC2626";
}

function severityDotColor(level: CheckSeverity): string {
  if (level === 2) return "#16A34A";
  if (level === 1) return "#D97706";
  return "#DC2626";
}

export default function BlogSeoEditor({ mode, initialBlog }: BlogSeoEditorProps) {
  const router = useRouter();
  const { theme, toggleTheme } = useAdminTheme();
  const isDark = theme === "dark";

  const editorRef = useRef<HTMLDivElement>(null);
  const featuredFileRef = useRef<HTMLInputElement>(null);
  const inlineImageFileRef = useRef<HTMLInputElement>(null);
  const savedRangeRef = useRef<Range | null>(null);
  const activeAnchorRef = useRef<HTMLAnchorElement | null>(null);
  const draftKey =
    mode === "edit" && (initialBlog?._id || initialBlog?.id)
      ? `rn_blog_draft_${initialBlog._id || initialBlog.id}`
      : "rn_blog_draft_new";

  const initialTagsStr = Array.isArray(initialBlog?.tags)
    ? initialBlog!.tags.join(", ")
    : typeof initialBlog?.tags === "string"
    ? initialBlog.tags
    : "";

  const [title, setTitle] = useState(initialBlog?.title || "");
  const [slug, setSlug] = useState(initialBlog?.slug || "");
  const [slugTouched, setSlugTouched] = useState(Boolean(initialBlog?.slug));
  const [summary, setSummary] = useState(initialBlog?.summary || "");
  const [contentHtml, setContentHtml] = useState(initialBlog?.content || "");
  const [focusKeyword, setFocusKeyword] = useState(initialBlog?.focusKeyword || "");
  const [seoTitle, setSeoTitle] = useState(initialBlog?.seoTitle || "");
  const [metaDescription, setMetaDescription] = useState(
    initialBlog?.metaDescription || initialBlog?.summary || ""
  );
  const [canonicalUrl, setCanonicalUrl] = useState(initialBlog?.canonicalUrl || "");
  const [robots, setRobots] = useState(initialBlog?.robots || "index, follow");
  const [status, setStatus] = useState<"Published" | "Draft" | "Pending Review">(
    (initialBlog?.status as any) || "Published"
  );
  const [publishedAt, setPublishedAt] = useState(
    initialBlog?.publishedAt
      ? String(initialBlog.publishedAt).slice(0, 10)
      : new Date().toISOString().split("T")[0]
  );
  const [author, setAuthor] = useState(initialBlog?.author || "RN Architectural Team");
  const [category, setCategory] = useState(initialBlog?.category || "Bath Design & Care");
  const [tags, setTags] = useState(initialTagsStr);
  const [image, setImage] = useState(initialBlog?.image || "");
  const [imageAlt, setImageAlt] = useState(initialBlog?.imageAlt || initialBlog?.title || "");

  // Editor UI State
  const [editorMode, setEditorMode] = useState<"visual" | "html">("visual");
  const [seoTab, setSeoTab] = useState<"seo" | "readability" | "schema" | "social">("seo");
  const [serpDevice, setSerpDevice] = useState<"desktop" | "mobile">("desktop");
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});
  const [saving, setSaving] = useState(false);
  const [uploadingFeatured, setUploadingFeatured] = useState(false);
  const [uploadingInlineImg, setUploadingInlineImg] = useState(false);
  const [copiedHtml, setCopiedHtml] = useState(false);
  const [copiedSchema, setCopiedSchema] = useState(false);
  const [toast, setToast] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [autoSaveLabel, setAutoSaveLabel] = useState("");
  const [hasRecoverableDraft, setHasRecoverableDraft] = useState(false);

  // Inline Link & Image Insert Bars (Zero pop-up prompt/modals!)
  const [showLinkBar, setShowLinkBar] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");
  const [linkText, setLinkText] = useState("");
  const [activeLinkInfo, setActiveLinkInfo] = useState<{ href: string; text: string } | null>(null);
  const [showInlineImgBar, setShowInlineImgBar] = useState(false);
  const [inlineImgUrl, setInlineImgUrl] = useState("");
  const [inlineImgAlt, setInlineImgAlt] = useState("");

  const showToast = (type: "success" | "error", text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  };

  // Initialize WYSIWYG innerHTML once on mount or when switching back from HTML source mode
  useEffect(() => {
    if (editorMode === "visual" && editorRef.current) {
      if (editorRef.current.innerHTML !== contentHtml) {
        editorRef.current.innerHTML = contentHtml;
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editorMode]);

  useEffect(() => {
    if (editorRef.current && initialBlog?.content) {
      editorRef.current.innerHTML = initialBlog.content;
    }
    try {
      const saved = localStorage.getItem(draftKey);
      if (saved && mode === "create") {
        const parsed = JSON.parse(saved);
        if (parsed?.title || parsed?.contentHtml) {
          setHasRecoverableDraft(true);
        }
      }
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Auto-save local recovery draft (debounced 1.2s)
  useEffect(() => {
    const timer = setTimeout(() => {
      if (!title && !contentHtml) return;
      try {
        localStorage.setItem(
          draftKey,
          JSON.stringify({
            title,
            slug,
            summary,
            contentHtml,
            focusKeyword,
            seoTitle,
            metaDescription,
            canonicalUrl,
            robots,
            status,
            publishedAt,
            author,
            category,
            tags,
            image,
            imageAlt,
            savedAt: Date.now(),
          })
        );
        setAutoSaveLabel("Local draft synced");
      } catch {}
    }, 1200);
    return () => clearTimeout(timer);
  }, [
    draftKey,
    title,
    slug,
    summary,
    contentHtml,
    focusKeyword,
    seoTitle,
    metaDescription,
    canonicalUrl,
    robots,
    status,
    publishedAt,
    author,
    category,
    tags,
    image,
    imageAlt,
  ]);

  const restoreLocalDraft = () => {
    try {
      const saved = localStorage.getItem(draftKey);
      if (!saved) return;
      const d = JSON.parse(saved);
      setTitle(d.title || "");
      setSlug(d.slug || "");
      setSlugTouched(Boolean(d.slug));
      setSummary(d.summary || "");
      setContentHtml(d.contentHtml || "");
      if (editorRef.current) editorRef.current.innerHTML = d.contentHtml || "";
      setFocusKeyword(d.focusKeyword || "");
      setSeoTitle(d.seoTitle || "");
      setMetaDescription(d.metaDescription || "");
      setCanonicalUrl(d.canonicalUrl || "");
      setRobots(d.robots || "index, follow");
      setStatus(d.status || "Draft");
      setPublishedAt(d.publishedAt || new Date().toISOString().split("T")[0]);
      setAuthor(d.author || "RN Architectural Team");
      setCategory(d.category || "Bath Design & Care");
      setTags(d.tags || "");
      setImage(d.image || "");
      setImageAlt(d.imageAlt || "");
      setHasRecoverableDraft(false);
      showToast("success", "Restored unsaved local draft.");
    } catch {}
  };

  // Auto-sync slug when editing title or focusKeyword if slug wasn't manually edited
  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!slugTouched) {
      setSlug(slugifyBlogText(focusKeyword || val));
    }
  };

  const handleFocusKeywordChange = (val: string) => {
    setFocusKeyword(val);
    if (!slugTouched && mode === "create") {
      setSlug(slugifyBlogText(val || title));
    }
  };

  // Live Yoast-style SEO & Readability computation
  const analysis = useMemo(
    () =>
      analyzeBlogSeo({
        title,
        seoTitle,
        slug,
        focusKeyword,
        metaDescription,
        summary,
        contentHtml,
        canonicalUrl,
        robots,
        publishedAt,
        author,
        category,
        tags,
        image,
        imageAlt,
      }),
    [
      title,
      seoTitle,
      slug,
      focusKeyword,
      metaDescription,
      summary,
      contentHtml,
      canonicalUrl,
      robots,
      publishedAt,
      author,
      category,
      tags,
      image,
      imageAlt,
    ]
  );

  // WYSIWYG Toolbar Commands
  const findAnchorFromNode = (node: Node | null): HTMLAnchorElement | null => {
    if (!node || !editorRef.current) return null;
    const el = node.nodeType === 1 ? (node as HTMLElement) : node.parentElement;
    const anchor = el?.closest("a") as HTMLAnchorElement | null;
    if (anchor && editorRef.current.contains(anchor)) return anchor;
    return null;
  };

  const findAnchorsInRange = (range: Range | null): HTMLAnchorElement[] => {
    if (!range || !editorRef.current) return [];
    const found: HTMLAnchorElement[] = [];
    const direct =
      findAnchorFromNode(range.startContainer) ||
      findAnchorFromNode(range.endContainer) ||
      findAnchorFromNode(range.commonAncestorContainer);
    if (direct) found.push(direct);
    const allAnchors = Array.from(editorRef.current.querySelectorAll("a"));
    for (const a of allAnchors) {
      try {
        if (!found.includes(a) && range.intersectsNode(a)) {
          found.push(a);
        }
      } catch {}
    }
    return found;
  };

  const inspectActiveLink = (rangeOverride?: Range | null) => {
    if (editorMode !== "visual" || !editorRef.current) {
      activeAnchorRef.current = null;
      setActiveLinkInfo(null);
      return null;
    }
    const sel = window.getSelection();
    const range =
      rangeOverride ??
      (sel && sel.rangeCount > 0 && editorRef.current.contains(sel.anchorNode)
        ? sel.getRangeAt(0)
        : savedRangeRef.current);

    if (!range) {
      activeAnchorRef.current = null;
      setActiveLinkInfo(null);
      return null;
    }

    const anchors = findAnchorsInRange(range);
    const anchor = anchors[0] || null;
    activeAnchorRef.current = anchor;
    if (anchor) {
      setActiveLinkInfo({
        href: anchor.getAttribute("href") || "",
        text: anchor.textContent || "",
      });
    } else {
      setActiveLinkInfo(null);
    }
    return anchor;
  };

  const saveEditorSelection = () => {
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0 && editorRef.current?.contains(sel.anchorNode)) {
      const cloned = sel.getRangeAt(0).cloneRange();
      savedRangeRef.current = cloned;
      inspectActiveLink(cloned);
    }
  };

  const restoreEditorSelection = () => {
    const sel = window.getSelection();
    if (savedRangeRef.current && sel) {
      sel.removeAllRanges();
      sel.addRange(savedRangeRef.current);
    }
  };

  const syncFromEditorDom = () => {
    if (editorRef.current) {
      setContentHtml(editorRef.current.innerHTML);
    }
  };

  const execFormat = (command: string, value?: string) => {
    if (editorMode !== "visual" || !editorRef.current) return;
    editorRef.current.focus();
    document.execCommand(command, false, value);
    syncFromEditorDom();
    saveEditorSelection();
  };

  const unwrapAnchorElement = (anchor: HTMLAnchorElement) => {
    const parent = anchor.parentNode;
    if (!parent) return;
    const frag = document.createDocumentFragment();
    while (anchor.firstChild) {
      frag.appendChild(anchor.firstChild);
    }
    parent.replaceChild(frag, anchor);
  };

  const handleRemoveLink = () => {
    if (editorMode !== "visual" || !editorRef.current) {
      showToast("error", "Switch to Visual Editor to remove links.");
      return;
    }

    editorRef.current.focus();
    const sel = window.getSelection();
    const currentRange =
      sel && sel.rangeCount > 0 && editorRef.current.contains(sel.anchorNode)
        ? sel.getRangeAt(0)
        : savedRangeRef.current;

    const anchorsToRemove = new Set<HTMLAnchorElement>();
    if (activeAnchorRef.current && editorRef.current.contains(activeAnchorRef.current)) {
      anchorsToRemove.add(activeAnchorRef.current);
    }
    for (const a of findAnchorsInRange(currentRange)) {
      anchorsToRemove.add(a);
    }

    if (anchorsToRemove.size === 0) {
      showToast("error", "Click inside or select a link first to remove it.");
      return;
    }

    anchorsToRemove.forEach((a) => unwrapAnchorElement(a));
    activeAnchorRef.current = null;
    setActiveLinkInfo(null);
    setLinkUrl("");
    setLinkText("");
    setShowLinkBar(false);
    syncFromEditorDom();
    showToast(
      "success",
      anchorsToRemove.size > 1
        ? `Removed ${anchorsToRemove.size} links (text preserved).`
        : "Link removed — text preserved."
    );
  };

  const openLinkEditorBar = (forceOpen = false) => {
    saveEditorSelection();
    const existingAnchor =
      activeAnchorRef.current && editorRef.current?.contains(activeAnchorRef.current)
        ? activeAnchorRef.current
        : inspectActiveLink();

    if (existingAnchor) {
      setLinkText(existingAnchor.textContent || "");
      setLinkUrl(existingAnchor.getAttribute("href") || "");
    } else {
      const selText = window.getSelection()?.toString() || "";
      setLinkText(selText);
      setLinkUrl("");
    }
    setShowInlineImgBar(false);
    setShowLinkBar((prev) => (forceOpen ? true : !prev));
  };

  const handleInsertLink = () => {
    const href = linkUrl.trim();
    if (!href) return;
    if (editorMode === "visual" && editorRef.current) {
      editorRef.current.focus();
      const existingAnchor =
        activeAnchorRef.current && editorRef.current.contains(activeAnchorRef.current)
          ? activeAnchorRef.current
          : null;
      const isExternal = /^https?:\/\//i.test(href) && !href.includes("rnvalves.com");

      if (existingAnchor) {
        // Update existing <a> in place (no duplicate/nested links)
        existingAnchor.setAttribute("href", href);
        if (linkText.trim()) {
          existingAnchor.textContent = linkText.trim();
        }
        if (isExternal) {
          existingAnchor.setAttribute("target", "_blank");
          existingAnchor.setAttribute("rel", "noopener noreferrer");
        } else {
          existingAnchor.removeAttribute("target");
          existingAnchor.removeAttribute("rel");
        }
        setActiveLinkInfo({ href, text: existingAnchor.textContent || "" });
        syncFromEditorDom();
        showToast("success", "Link updated.");
      } else {
        restoreEditorSelection();
        const label = linkText.trim() || href;
        const html = `<a href="${escapeHtmlStr(href)}"${
          isExternal ? ' target="_blank" rel="noopener noreferrer"' : ""
        }>${escapeHtmlStr(label)}</a>`;
        document.execCommand("insertHTML", false, html);
        syncFromEditorDom();
        showToast("success", "Link inserted.");
      }
    } else {
      const label = linkText.trim() || href;
      setContentHtml((prev) => `${prev}<a href="${escapeHtmlStr(href)}">${escapeHtmlStr(label)}</a>`);
    }
    setLinkUrl("");
    setLinkText("");
    setShowLinkBar(false);
  };

  const handleInsertInlineImage = () => {
    const src = inlineImgUrl.trim();
    if (!src) return;
    const alt = inlineImgAlt.trim() || focusKeyword || title || "RN Valves Blog Image";
    const imgHtml = `<p><img src="${escapeHtmlStr(src)}" alt="${escapeHtmlStr(alt)}" /></p>`;
    if (editorMode === "visual" && editorRef.current) {
      editorRef.current.focus();
      restoreEditorSelection();
      document.execCommand("insertHTML", false, imgHtml);
      syncFromEditorDom();
    } else {
      setContentHtml((prev) => `${prev}\n${imgHtml}`);
    }
    setInlineImgUrl("");
    setInlineImgAlt("");
    setShowInlineImgBar(false);
  };

  const buildBlogMediaKey = (folder: "website/blogs" | "website/blogs/inline", file: File) => {
    const safeName = (file.name || "image.webp").replace(/[^a-zA-Z0-9._-]/g, "_");
    const safeSlug = (slug || title || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48);
    const prefix = safeSlug ? `${safeSlug}_` : "";
    return `${folder}/${Date.now()}_${prefix}${safeName}`;
  };

  const handleFeaturedUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingFeatured(true);
    try {
      const result = await uploadFileToR2(file, buildBlogMediaKey("website/blogs", file));
      if (!result.success || !result.url) {
        showToast("error", result.error || "Image upload failed.");
        return;
      }
      setImage(result.url);
      if (!imageAlt) setImageAlt(focusKeyword || title || file.name.replace(/\.[^.]+$/, ""));
      showToast("success", "Featured image uploaded to R2 CDN.");
    } catch (err: any) {
      showToast("error", err?.message || "Image upload failed.");
    } finally {
      setUploadingFeatured(false);
      if (featuredFileRef.current) featuredFileRef.current.value = "";
    }
  };

  const handleInlineImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingInlineImg(true);
    try {
      const result = await uploadFileToR2(file, buildBlogMediaKey("website/blogs/inline", file));
      if (!result.success || !result.url) {
        showToast("error", result.error || "Inline image upload failed.");
        return;
      }
      setInlineImgUrl(result.url);
      if (!inlineImgAlt) setInlineImgAlt(focusKeyword || title || "");
      showToast("success", "Inline image uploaded — click Insert.");
    } catch (err: any) {
      showToast("error", err?.message || "Inline image upload failed.");
    } finally {
      setUploadingInlineImg(false);
      if (inlineImageFileRef.current) inlineImageFileRef.current.value = "";
    }
  };

  const handleCopyFullHtml = async () => {
    const fullHtml = `${analysis.schemaSnippet}\n\n<article>\n<h1>${escapeHtmlStr(
      title
    )}</h1>\n${contentHtml}\n</article>`;
    try {
      await navigator.clipboard.writeText(fullHtml);
      setCopiedHtml(true);
      setTimeout(() => setCopiedHtml(false), 2000);
      showToast("success", "Article HTML + SEO Schema copied!");
    } catch {
      showToast("error", "Clipboard copy failed.");
    }
  };

  const handleCopySchema = async () => {
    try {
      await navigator.clipboard.writeText(analysis.schemaSnippet);
      setCopiedSchema(true);
      setTimeout(() => setCopiedSchema(false), 2000);
      showToast("success", "Meta tags & JSON-LD Schema copied!");
    } catch {
      showToast("error", "Clipboard copy failed.");
    }
  };

  const handlePersistBlog = async (overrideStatus?: "Published" | "Draft" | "Pending Review") => {
    if (!title.trim()) {
      showToast("error", "Please enter a blog post title first.");
      return;
    }

    const finalStatus = overrideStatus || status;
    const finalSlug = slug.trim() || slugifyBlogText(title);
    const finalSummary = summary.trim() || metaDescription.trim();

    setSaving(true);
    try {
      const payload = {
        title: title.trim(),
        slug: finalSlug,
        author: author.trim() || "RN Architectural Team",
        category: category.trim() || "Bath Design & Care",
        image: image.trim(),
        imageAlt: imageAlt.trim(),
        summary: finalSummary,
        content: contentHtml,
        status: finalStatus,
        publishedAt: publishedAt || new Date().toISOString().split("T")[0],
        focusKeyword: focusKeyword.trim(),
        seoTitle: seoTitle.trim(),
        metaDescription: metaDescription.trim(),
        canonicalUrl: canonicalUrl.trim(),
        robots,
        tags: tags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        seoScore: analysis.seoScore,
        readabilityScore: analysis.readabilityScore,
      };

      const targetId = initialBlog?._id || initialBlog?.id;
      const url = mode === "edit" && targetId ? `/api/blogs/${targetId}` : "/api/blogs";
      const method = mode === "edit" && targetId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        credentials: "include",
        headers: { "Content-Type": "application/json", ...getAuthHeaders() },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => null);
      if (!res.ok) {
        showToast("error", data?.error || "Failed to save blog article.");
        return;
      }

      setStatus(finalStatus);
      try {
        localStorage.removeItem(draftKey);
      } catch {}

      showToast(
        "success",
        mode === "edit"
          ? `Blog "${title.trim()}" updated (${finalStatus})!`
          : `Blog "${title.trim()}" created (${finalStatus})!`
      );

      if (mode === "create" && (data?._id || data?.id)) {
        router.replace(`/admin/blogs/${data._id || data.id}/edit`);
      }
    } catch (err: any) {
      showToast("error", err?.message || "Network error while saving blog.");
    } finally {
      setSaving(false);
    }
  };

  // ── Theme Tokens (Matching RN Valves Admin Panel) ──
  const cardBg = isDark ? "#0D1117" : "#FFFFFF";
  const surfaceBg = isDark ? "#161B22" : "#F8FAFC";
  const border = isDark ? "#21262D" : "#E2E8F0";
  const inputBorder = isDark ? "#30363D" : "#CBD5E1";
  const inputBg = isDark ? "#0D1117" : "#FFFFFF";
  const textMain = isDark ? "#F0F6FC" : "#0F172A";
  const textMuted = isDark ? "#8B949E" : "#64748B";
  const brandBlue = "#0077B6";

  const fieldStyle: React.CSSProperties = {
    width: "100%",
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

  const labelStyle: React.CSSProperties = {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    fontSize: "12px",
    fontWeight: 700,
    color: textMuted,
    marginBottom: "6px",
  };

  const toolbarBtnStyle: React.CSSProperties = {
    height: "32px",
    padding: "0 10px",
    borderRadius: "6px",
    border: `1px solid ${border}`,
    background: cardBg,
    color: textMain,
    fontSize: "12.5px",
    fontWeight: 700,
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "4px",
  };

  const renderCheckGroups = (prefix: string, items: SeoCheckItem[]) => {
    const groups: Array<{ level: CheckSeverity; title: string; items: SeoCheckItem[] }> = [
      { level: 0, title: "Problems", items: items.filter((i) => i.level === 0) },
      { level: 1, title: "Improvements", items: items.filter((i) => i.level === 1) },
      { level: 2, title: "Good Results", items: items.filter((i) => i.level === 2) },
    ];

    return (
      <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginTop: "14px" }}>
        {groups.map((grp) => {
          if (grp.items.length === 0) return null;
          const key = `${prefix}-${grp.level}`;
          const isCollapsed = Boolean(collapsedGroups[key]);
          const dotColor = severityDotColor(grp.level);

          return (
            <div
              key={key}
              style={{
                border: `1px solid ${border}`,
                borderRadius: "10px",
                background: surfaceBg,
                overflow: "hidden",
              }}
            >
              <button
                type="button"
                onClick={() =>
                  setCollapsedGroups((prev) => ({ ...prev, [key]: !prev[key] }))
                }
                style={{
                  width: "100%",
                  padding: "10px 14px",
                  background: "transparent",
                  border: "none",
                  borderBottom: isCollapsed ? "none" : `1px solid ${border}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  cursor: "pointer",
                  color: textMain,
                  fontSize: "13px",
                  fontWeight: 800,
                }}
              >
                <span style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
                  <span
                    style={{
                      width: "10px",
                      height: "10px",
                      borderRadius: "50%",
                      background: dotColor,
                      display: "inline-block",
                    }}
                  />
                  <span>
                    {grp.title} ({grp.items.length})
                  </span>
                </span>
                {isCollapsed ? <ChevronRight size={15} /> : <ChevronDown size={15} />}
              </button>

              {!isCollapsed && (
                <ul
                  style={{
                    listStyle: "none",
                    margin: 0,
                    padding: "10px 14px",
                    display: "flex",
                    flexDirection: "column",
                    gap: "8px",
                    background: cardBg,
                  }}
                >
                  {grp.items.map((chk, idx) => (
                    <li
                      key={idx}
                      style={{
                        display: "flex",
                        alignItems: "flex-start",
                        gap: "10px",
                        fontSize: "13px",
                        lineHeight: 1.45,
                        color: textMain,
                      }}
                    >
                      <span
                        style={{
                          width: "9px",
                          height: "9px",
                          borderRadius: "50%",
                          background: dotColor,
                          marginTop: "6px",
                          flexShrink: 0,
                        }}
                      />
                      <span>{chk.text}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  const titleLen = analysis.effectiveTitle.length;
  const descLen = analysis.effectiveDescription.length;
  const titleBarColor = titleLen >= 30 && titleLen <= 60 ? "#16A34A" : titleLen > 0 && titleLen <= 70 ? "#D97706" : "#DC2626";
  const descBarColor = descLen >= 120 && descLen <= 156 ? "#16A34A" : descLen >= 70 && descLen <= 170 ? "#D97706" : "#DC2626";

  const tagChips = tags
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
      <AdminHeader
        title={mode === "edit" ? "Edit Blog Article & SEO" : "Create New Blog Article"}
        subtitle="Full-page Yoast-grade Blog Editor with live SEO, Readability, SERP preview, Schema & R2 Media upload."
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      {/* Toast Notification */}
      {toast && (
        <div
          style={{
            position: "fixed",
            top: "20px",
            right: "24px",
            zIndex: 100000,
            padding: "12px 18px",
            borderRadius: "10px",
            background: toast.type === "success" ? "#065F46" : "#991B1B",
            color: "#FFFFFF",
            fontSize: "13.5px",
            fontWeight: 700,
            display: "flex",
            alignItems: "center",
            gap: "9px",
            boxShadow: "0 12px 32px rgba(0, 0, 0, 0.25)",
          }}
        >
          {toast.type === "success" ? <CheckCircle2 size={17} /> : <AlertCircle size={17} />}
          <span>{toast.text}</span>
        </div>
      )}

      <main
        style={{
          padding: "20px 26px 48px",
          maxWidth: "1480px",
          margin: "0 auto",
          width: "100%",
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
          gap: "18px",
        }}
      >
        {/* Top Action Bar */}
        <div
          style={{
            background: cardBg,
            border: `1px solid ${border}`,
            borderRadius: "14px",
            padding: "14px 20px",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "12px",
            boxShadow: isDark ? "none" : "0 1px 4px rgba(15, 23, 42, 0.05)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={() => router.push("/admin/blogs")}
              style={{
                height: "36px",
                padding: "0 14px",
                borderRadius: "8px",
                border: `1px solid ${inputBorder}`,
                background: surfaceBg,
                color: textMain,
                fontSize: "13px",
                fontWeight: 700,
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: "7px",
              }}
            >
              <ArrowLeft size={15} />
              <span>Back to Blogs</span>
            </button>

            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <span
                style={{
                  padding: "3px 10px",
                  borderRadius: "999px",
                  fontSize: "11.5px",
                  fontWeight: 800,
                  background:
                    status === "Published"
                      ? "rgba(22, 163, 74, 0.14)"
                      : status === "Pending Review"
                      ? "rgba(217, 119, 6, 0.14)"
                      : "rgba(100, 116, 139, 0.16)",
                  color:
                    status === "Published"
                      ? "#16A34A"
                      : status === "Pending Review"
                      ? "#D97706"
                      : textMuted,
                }}
              >
                {status}
              </span>
              {autoSaveLabel && (
                <span style={{ fontSize: "12px", color: textMuted }}>{autoSaveLabel}</span>
              )}
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={handleCopyFullHtml}
              style={{
                height: "38px",
                padding: "0 14px",
                borderRadius: "8px",
                border: `1px solid ${inputBorder}`,
                background: cardBg,
                color: textMain,
                fontSize: "12.5px",
                fontWeight: 700,
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
              }}
            >
              {copiedHtml ? <Check size={14} color="#16A34A" /> : <Copy size={14} />}
              <span>{copiedHtml ? "Copied!" : "Copy HTML"}</span>
            </button>

            {mode === "edit" && slug && (
              <a
                href={`/blogs/${encodeURIComponent(slug)}`}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  height: "38px",
                  padding: "0 14px",
                  borderRadius: "8px",
                  border: `1px solid ${inputBorder}`,
                  background: cardBg,
                  color: brandBlue,
                  fontSize: "12.5px",
                  fontWeight: 700,
                  textDecoration: "none",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                }}
              >
                <ExternalLink size={14} />
                <span>View Live</span>
              </a>
            )}

            <button
              type="button"
              disabled={saving}
              onClick={() => handlePersistBlog("Draft")}
              style={{
                height: "38px",
                padding: "0 16px",
                borderRadius: "8px",
                border: `1px solid ${brandBlue}`,
                background: cardBg,
                color: brandBlue,
                fontSize: "13px",
                fontWeight: 700,
                cursor: saving ? "wait" : "pointer",
              }}
            >
              Save Draft
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={() => handlePersistBlog(status === "Draft" ? "Published" : status)}
              style={{
                height: "38px",
                padding: "0 20px",
                borderRadius: "8px",
                border: "none",
                background: brandBlue,
                color: "#FFFFFF",
                fontSize: "13px",
                fontWeight: 700,
                cursor: saving ? "wait" : "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: "7px",
                boxShadow: "0 4px 12px rgba(0, 119, 182, 0.25)",
              }}
            >
              <Save size={15} />
              <span>
                {saving
                  ? "Saving..."
                  : mode === "edit"
                  ? "Update Article"
                  : "Publish Article"}
              </span>
            </button>
          </div>
        </div>

        {/* Optional Local Draft Recovery Banner */}
        {hasRecoverableDraft && (
          <div
            style={{
              background: isDark ? "rgba(0, 119, 182, 0.14)" : "#F0F9FF",
              border: "1px solid rgba(0, 119, 182, 0.35)",
              borderRadius: "10px",
              padding: "12px 16px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "12px",
              flexWrap: "wrap",
            }}
          >
            <span style={{ fontSize: "13px", fontWeight: 600, color: textMain }}>
              An unsaved local draft was found in your browser. Would you like to restore it?
            </span>
            <div style={{ display: "flex", gap: "8px" }}>
              <button
                type="button"
                onClick={restoreLocalDraft}
                style={{
                  padding: "6px 14px",
                  borderRadius: "6px",
                  border: "none",
                  background: brandBlue,
                  color: "#FFFFFF",
                  fontSize: "12px",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                Restore Draft
              </button>
              <button
                type="button"
                onClick={() => {
                  try {
                    localStorage.removeItem(draftKey);
                  } catch {}
                  setHasRecoverableDraft(false);
                }}
                style={{
                  padding: "6px 12px",
                  borderRadius: "6px",
                  border: `1px solid ${inputBorder}`,
                  background: cardBg,
                  color: textMuted,
                  fontSize: "12px",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        {/* 2-Column Studio Workspace */}
        <div className="rn-blog-studio-grid">
          {/* ══════════════════════════════════════════════════════════
              LEFT COLUMN: COMPOSER + YOAST-STYLE SEO STUDIO
          ══════════════════════════════════════════════════════════ */}
          <div style={{ display: "flex", flexDirection: "column", gap: "20px", minWidth: 0 }}>
            {/* Card 1: Article Composer */}
            <section
              style={{
                background: cardBg,
                border: `1px solid ${border}`,
                borderRadius: "14px",
                padding: "22px 24px",
                display: "flex",
                flexDirection: "column",
                gap: "14px",
                boxShadow: isDark ? "none" : "0 1px 4px rgba(15, 23, 42, 0.04)",
              }}
            >
              <div>
                <label style={labelStyle}>
                  <span>Article Headline (H1) *</span>
                  <span style={{ fontWeight: 600, color: textMuted }}>{title.length} chars</span>
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="Enter compelling blog article title (e.g. How to Choose Best PTMT Faucets for Indian Homes)"
                  style={{
                    ...fieldStyle,
                    height: "52px",
                    fontSize: "20px",
                    fontWeight: 800,
                    letterSpacing: "-0.02em",
                    padding: "10px 14px",
                  }}
                />
              </div>

              <div>
                <label style={labelStyle}>
                  <span>Short Excerpt / Summary (Shown on Blog Listing Cards)</span>
                  <button
                    type="button"
                    onClick={() => {
                      if (summary.trim()) {
                        setMetaDescription(summary.trim().slice(0, 156));
                        showToast("success", "Synced excerpt into Meta Description.");
                      }
                    }}
                    style={{
                      background: "none",
                      border: "none",
                      color: brandBlue,
                      fontSize: "11.5px",
                      fontWeight: 700,
                      cursor: "pointer",
                      padding: 0,
                    }}
                  >
                    Copy to Meta Description →
                  </button>
                </label>
                <textarea
                  rows={2}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="Write a crisp 1–2 sentence overview that hooks readers on the blog index..."
                  style={{
                    ...fieldStyle,
                    height: "auto",
                    minHeight: "64px",
                    padding: "10px 12px",
                    resize: "vertical",
                    lineHeight: 1.5,
                  }}
                />
              </div>

              {/* Pro Rich-Text Formatting Toolbar */}
              <div
                style={{
                  border: `1px solid ${border}`,
                  borderRadius: "10px",
                  overflow: "hidden",
                  background: surfaceBg,
                }}
              >
                <div
                  style={{
                    padding: "9px 12px",
                    borderBottom: `1px solid ${border}`,
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    gap: "6px",
                    background: surfaceBg,
                  }}
                >
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => execFormat("formatBlock", "h2")}
                    style={toolbarBtnStyle}
                    title="Heading 2"
                  >
                    H2
                  </button>
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => execFormat("formatBlock", "h3")}
                    style={toolbarBtnStyle}
                    title="Heading 3"
                  >
                    H3
                  </button>
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => execFormat("formatBlock", "h4")}
                    style={toolbarBtnStyle}
                    title="Heading 4"
                  >
                    H4
                  </button>
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => execFormat("formatBlock", "p")}
                    style={toolbarBtnStyle}
                    title="Paragraph"
                  >
                    P
                  </button>

                  <span style={{ width: "1px", height: "20px", background: border, margin: "0 2px" }} />

                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => execFormat("bold")}
                    style={toolbarBtnStyle}
                    title="Bold"
                  >
                    <Bold size={14} />
                  </button>
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => execFormat("italic")}
                    style={toolbarBtnStyle}
                    title="Italic"
                  >
                    <Italic size={14} />
                  </button>
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => execFormat("underline")}
                    style={toolbarBtnStyle}
                    title="Underline"
                  >
                    <Underline size={14} />
                  </button>

                  <span style={{ width: "1px", height: "20px", background: border, margin: "0 2px" }} />

                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => execFormat("insertUnorderedList")}
                    style={toolbarBtnStyle}
                    title="Bullet List"
                  >
                    <List size={15} />
                  </button>
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => execFormat("insertOrderedList")}
                    style={toolbarBtnStyle}
                    title="Numbered List"
                  >
                    <ListOrdered size={15} />
                  </button>
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => execFormat("formatBlock", "blockquote")}
                    style={toolbarBtnStyle}
                    title="Quote Block"
                  >
                    <Quote size={14} />
                  </button>

                  <span style={{ width: "1px", height: "20px", background: border, margin: "0 2px" }} />

                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      saveEditorSelection();
                    }}
                    onClick={() => openLinkEditorBar(false)}
                    style={{
                      ...toolbarBtnStyle,
                      borderColor: showLinkBar || activeLinkInfo ? brandBlue : border,
                      color: showLinkBar || activeLinkInfo ? brandBlue : textMain,
                      background:
                        activeLinkInfo && !showLinkBar
                          ? isDark
                            ? "rgba(0, 119, 182, 0.16)"
                            : "#F0F9FF"
                          : cardBg,
                    }}
                    title={activeLinkInfo ? "Edit Selected Link" : "Insert Link"}
                  >
                    <Link2 size={14} /> {activeLinkInfo ? "Edit Link" : "Link"}
                  </button>

                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      saveEditorSelection();
                    }}
                    onClick={handleRemoveLink}
                    style={{
                      ...toolbarBtnStyle,
                      borderColor: activeLinkInfo ? "#DC2626" : border,
                      color: activeLinkInfo ? "#DC2626" : textMuted,
                      background: activeLinkInfo
                        ? isDark
                          ? "rgba(220, 38, 38, 0.16)"
                          : "#FEF2F2"
                        : cardBg,
                    }}
                    title="Remove Link (Unlink selected text or cursor link)"
                  >
                    <Unlink size={14} /> Unlink
                  </button>

                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      saveEditorSelection();
                    }}
                    onClick={() => {
                      saveEditorSelection();
                      setShowLinkBar(false);
                      setShowInlineImgBar((p) => !p);
                    }}
                    style={{
                      ...toolbarBtnStyle,
                      borderColor: showInlineImgBar ? brandBlue : border,
                      color: showInlineImgBar ? brandBlue : textMain,
                    }}
                    title="Insert Image"
                  >
                    <ImageIcon size={14} /> Image
                  </button>

                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => execFormat("undo")}
                    style={toolbarBtnStyle}
                    title="Undo"
                  >
                    <Undo2 size={14} />
                  </button>
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => execFormat("redo")}
                    style={toolbarBtnStyle}
                    title="Redo"
                  >
                    <Redo2 size={14} />
                  </button>

                  {/* Visual / HTML Mode Switch */}
                  <button
                    type="button"
                    onClick={() => setEditorMode((m) => (m === "visual" ? "html" : "visual"))}
                    style={{
                      ...toolbarBtnStyle,
                      marginLeft: "auto",
                      background: editorMode === "html" ? brandBlue : cardBg,
                      color: editorMode === "html" ? "#FFFFFF" : brandBlue,
                      borderColor: brandBlue,
                    }}
                  >
                    {editorMode === "visual" ? <Code2 size={14} /> : <Eye size={14} />}
                    <span>{editorMode === "visual" ? "HTML Code" : "Visual Editor"}</span>
                  </button>
                </div>

                {/* Active Link Quick Inspector Bar (Appears automatically when cursor is inside a link) */}
                {editorMode === "visual" && activeLinkInfo && !showLinkBar && (
                  <div
                    style={{
                      padding: "8px 14px",
                      borderBottom: `1px solid ${border}`,
                      background: isDark ? "rgba(0, 119, 182, 0.12)" : "#F0F9FF",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: "10px",
                      flexWrap: "wrap",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        minWidth: 0,
                        flex: 1,
                      }}
                    >
                      <Link2 size={14} color={brandBlue} style={{ flexShrink: 0 }} />
                      <span style={{ fontSize: "12px", fontWeight: 700, color: textMain, flexShrink: 0 }}>
                        Active Link:
                      </span>
                      <a
                        href={activeLinkInfo.href || "#"}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          fontSize: "12px",
                          fontWeight: 600,
                          color: brandBlue,
                          textDecoration: "underline",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                          maxWidth: "380px",
                        }}
                        title={activeLinkInfo.href}
                      >
                        {activeLinkInfo.href || "(empty URL)"}
                      </a>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "6px", flexShrink: 0 }}>
                      <button
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => openLinkEditorBar(true)}
                        style={{
                          height: "28px",
                          padding: "0 10px",
                          borderRadius: "6px",
                          border: `1px solid ${brandBlue}`,
                          background: cardBg,
                          color: brandBlue,
                          fontSize: "11.5px",
                          fontWeight: 700,
                          cursor: "pointer",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "4px",
                        }}
                      >
                        <Pencil size={12} />
                        <span>Edit URL</span>
                      </button>
                      <button
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={handleRemoveLink}
                        style={{
                          height: "28px",
                          padding: "0 10px",
                          borderRadius: "6px",
                          border: "1px solid #DC2626",
                          background: "#DC2626",
                          color: "#FFFFFF",
                          fontSize: "11.5px",
                          fontWeight: 700,
                          cursor: "pointer",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "4px",
                        }}
                      >
                        <Unlink size={12} />
                        <span>Remove Link</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* Inline Link Insertion / Edit Drawer */}
                {showLinkBar && (
                  <div
                    style={{
                      padding: "12px 14px",
                      borderBottom: `1px solid ${border}`,
                      background: cardBg,
                      display: "flex",
                      flexDirection: "column",
                      gap: "10px",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        flexWrap: "wrap",
                        gap: "8px",
                        alignItems: "center",
                      }}
                    >
                      <input
                        type="text"
                        value={linkText}
                        onChange={(e) => setLinkText(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            handleInsertLink();
                          }
                        }}
                        placeholder="Link text (e.g. Explore PTMT Faucets)"
                        style={{ ...fieldStyle, height: "35px", fontSize: "12.5px", flex: "1 1 180px", width: "auto" }}
                      />
                      <input
                        type="text"
                        value={linkUrl}
                        onChange={(e) => setLinkUrl(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            handleInsertLink();
                          }
                        }}
                        placeholder="/faucets/ptmt-taps-or-faucets or https://..."
                        style={{ ...fieldStyle, height: "35px", fontSize: "12.5px", flex: "1.4 1 220px", width: "auto" }}
                      />
                      <button
                        type="button"
                        onClick={handleInsertLink}
                        style={{
                          height: "35px",
                          padding: "0 14px",
                          borderRadius: "7px",
                          border: "none",
                          background: brandBlue,
                          color: "#FFFFFF",
                          fontSize: "12.5px",
                          fontWeight: 700,
                          cursor: "pointer",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {activeLinkInfo ? "Update Link" : "Insert Link"}
                      </button>
                      {activeLinkInfo && (
                        <button
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={handleRemoveLink}
                          style={{
                            height: "35px",
                            padding: "0 12px",
                            borderRadius: "7px",
                            border: "1px solid #DC2626",
                            background: isDark ? "rgba(220, 38, 38, 0.16)" : "#FEF2F2",
                            color: "#DC2626",
                            fontSize: "12.5px",
                            fontWeight: 700,
                            cursor: "pointer",
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "5px",
                            whiteSpace: "nowrap",
                          }}
                        >
                          <Unlink size={13} />
                          <span>Remove Link</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setShowLinkBar(false)}
                        title="Close"
                        style={{
                          height: "35px",
                          width: "35px",
                          borderRadius: "7px",
                          border: `1px solid ${border}`,
                          background: surfaceBg,
                          color: textMuted,
                          cursor: "pointer",
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0,
                        }}
                      >
                        <X size={14} />
                      </button>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap" }}>
                      <span style={{ fontSize: "11px", fontWeight: 700, color: textMuted }}>
                        Quick Internal Links:
                      </span>
                      {QUICK_INTERNAL_LINKS.map((ql) => (
                        <button
                          key={ql.href}
                          type="button"
                          onClick={() => {
                            setLinkUrl(ql.href);
                            if (!linkText) setLinkText(ql.label);
                          }}
                          style={{
                            padding: "2px 8px",
                            borderRadius: "999px",
                            border: `1px solid ${border}`,
                            background: surfaceBg,
                            color: brandBlue,
                            fontSize: "11px",
                            fontWeight: 700,
                            cursor: "pointer",
                          }}
                        >
                          + {ql.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Inline Image Insertion Drawer */}
                {showInlineImgBar && (
                  <div
                    style={{
                      padding: "12px 14px",
                      borderBottom: `1px solid ${border}`,
                      background: cardBg,
                      display: "grid",
                      gridTemplateColumns: "auto 1fr 1fr auto",
                      gap: "8px",
                      alignItems: "center",
                    }}
                  >
                    <input
                      ref={inlineImageFileRef}
                      type="file"
                      accept="image/*"
                      onChange={handleInlineImageUpload}
                      style={{ display: "none" }}
                    />
                    <button
                      type="button"
                      disabled={uploadingInlineImg}
                      onClick={() => inlineImageFileRef.current?.click()}
                      style={{
                        height: "35px",
                        padding: "0 12px",
                        borderRadius: "7px",
                        border: `1px solid ${inputBorder}`,
                        background: surfaceBg,
                        color: textMain,
                        fontSize: "12px",
                        fontWeight: 700,
                        cursor: "pointer",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "5px",
                      }}
                    >
                      <Upload size={13} />
                      <span>{uploadingInlineImg ? "Uploading..." : "Upload"}</span>
                    </button>
                    <input
                      type="text"
                      value={inlineImgUrl}
                      onChange={(e) => setInlineImgUrl(e.target.value)}
                      placeholder="Image URL (or upload left)"
                      style={{ ...fieldStyle, height: "35px", fontSize: "12.5px" }}
                    />
                    <input
                      type="text"
                      value={inlineImgAlt}
                      onChange={(e) => setInlineImgAlt(e.target.value)}
                      placeholder="Image alt text (include keyword)"
                      style={{ ...fieldStyle, height: "35px", fontSize: "12.5px" }}
                    />
                    <button
                      type="button"
                      onClick={handleInsertInlineImage}
                      style={{
                        height: "35px",
                        padding: "0 14px",
                        borderRadius: "7px",
                        border: "none",
                        background: brandBlue,
                        color: "#FFFFFF",
                        fontSize: "12.5px",
                        fontWeight: 700,
                        cursor: "pointer",
                      }}
                    >
                      Insert
                    </button>
                  </div>
                )}

                {/* Visual Rich Text Canvas OR HTML Source Textarea */}
                {editorMode === "visual" ? (
                  <div
                    ref={editorRef}
                    contentEditable
                    suppressContentEditableWarning
                    role="textbox"
                    aria-multiline="true"
                    aria-label="Blog post content editor"
                    className="rn-blog-editor-canvas"
                    onInput={() => {
                      syncFromEditorDom();
                      inspectActiveLink();
                    }}
                    onClick={(e) => {
                      const clickedAnchor = (e.target as HTMLElement | null)?.closest("a");
                      if (clickedAnchor && editorRef.current?.contains(clickedAnchor)) {
                        e.preventDefault();
                      }
                      saveEditorSelection();
                    }}
                    onBlur={saveEditorSelection}
                    onKeyUp={saveEditorSelection}
                    onMouseUp={saveEditorSelection}
                    onPaste={(e) => {
                      e.preventDefault();
                      const html = e.clipboardData.getData("text/html");
                      if (html) {
                        const doc = new DOMParser().parseFromString(html, "text/html");
                        const cleaned = Array.from(doc.body.childNodes)
                          .map(sanitizePastedNode)
                          .join("");
                        document.execCommand("insertHTML", false, cleaned);
                      } else {
                        const txt = e.clipboardData.getData("text/plain");
                        document.execCommand("insertText", false, txt);
                      }
                      syncFromEditorDom();
                    }}
                    style={{
                      minHeight: "380px",
                      padding: "18px 20px",
                      background: cardBg,
                      color: textMain,
                      fontSize: "15px",
                      lineHeight: 1.72,
                      outline: "none",
                      overflowWrap: "anywhere",
                    }}
                  />
                ) : (
                  <textarea
                    value={contentHtml}
                    onChange={(e) => setContentHtml(e.target.value)}
                    placeholder="<h2>Section Heading</h2><p>Write clean semantic HTML here...</p>"
                    style={{
                      width: "100%",
                      minHeight: "380px",
                      padding: "16px 18px",
                      background: isDark ? "#090D12" : "#0F172A",
                      color: "#E2E8F0",
                      border: "none",
                      fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
                      fontSize: "13px",
                      lineHeight: 1.6,
                      outline: "none",
                      resize: "vertical",
                      boxSizing: "border-box",
                    }}
                  />
                )}

                {/* Live Word / Reading Stats Footer */}
                <div
                  style={{
                    padding: "9px 16px",
                    borderTop: `1px solid ${border}`,
                    background: surfaceBg,
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "10px",
                    fontSize: "12px",
                    color: textMuted,
                    fontWeight: 600,
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "14px", flexWrap: "wrap" }}>
                    <span>
                      <strong style={{ color: textMain }}>{analysis.wordCount}</strong> words
                    </span>
                    <span>
                      <strong style={{ color: textMain }}>{analysis.readingMinutes} min</strong> read
                    </span>
                    <span>
                      <strong style={{ color: textMain }}>{analysis.headingCount}</strong> headings
                    </span>
                    <span>
                      <strong style={{ color: textMain }}>{analysis.internalLinks}</strong> internal /{" "}
                      <strong style={{ color: textMain }}>{analysis.externalLinks}</strong> external links
                    </span>
                    <span>
                      <strong style={{ color: textMain }}>{analysis.imageCount}</strong> images
                    </span>
                  </div>
                  <span>{analysis.charCount.toLocaleString()} characters</span>
                </div>
              </div>
            </section>

            {/* Card 2: Yoast-Style SEO, Readability, Schema & Social Panel */}
            <section
              style={{
                background: cardBg,
                border: `1px solid ${border}`,
                borderRadius: "14px",
                overflow: "hidden",
                boxShadow: isDark ? "none" : "0 1px 4px rgba(15, 23, 42, 0.04)",
              }}
            >
              {/* SEO Studio Tab Header */}
              <div
                role="tablist"
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  borderBottom: `1px solid ${border}`,
                  background: surfaceBg,
                  padding: "0 12px",
                }}
              >
                {[
                  {
                    id: "seo" as const,
                    label: `SEO (${analysis.seoScore}/100)`,
                    dot: scoreColor(analysis.seoScore),
                    icon: <Sparkles size={14} />,
                  },
                  {
                    id: "readability" as const,
                    label: `Readability (${analysis.readabilityScore}/100)`,
                    dot: scoreColor(analysis.readabilityScore),
                    icon: <BookOpen size={14} />,
                  },
                  {
                    id: "schema" as const,
                    label: "Schema & Technical",
                    dot: null,
                    icon: <FileCode2 size={14} />,
                  },
                  {
                    id: "social" as const,
                    label: "Social Preview",
                    dot: null,
                    icon: <Share2 size={14} />,
                  },
                ].map((t) => {
                  const active = seoTab === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSeoTab(t.id)}
                      style={{
                        padding: "13px 16px",
                        background: "transparent",
                        border: "none",
                        borderBottom: `3px solid ${active ? brandBlue : "transparent"}`,
                        color: active ? brandBlue : textMuted,
                        fontSize: "13.5px",
                        fontWeight: active ? 800 : 600,
                        cursor: "pointer",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "8px",
                      }}
                    >
                      {t.dot ? (
                        <span
                          style={{
                            width: "10px",
                            height: "10px",
                            borderRadius: "50%",
                            background: t.dot,
                            display: "inline-block",
                          }}
                        />
                      ) : (
                        t.icon
                      )}
                      <span>{t.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* TAB 1: SEO PANEL */}
              {seoTab === "seo" && (
                <div style={{ padding: "22px 24px", display: "flex", flexDirection: "column", gap: "16px" }}>
                  {/* Focus Keyphrase */}
                  <div>
                    <label style={labelStyle}>
                      <span>Focus Keyphrase</span>
                      {focusKeyword.trim() && (
                        <span
                          style={{
                            fontSize: "11px",
                            fontWeight: 700,
                            padding: "2px 8px",
                            borderRadius: "999px",
                            background: "rgba(0, 119, 182, 0.12)",
                            color: brandBlue,
                          }}
                        >
                          Density: {analysis.keywordDensity.toFixed(1)}% ({analysis.keywordCount}×)
                        </span>
                      )}
                    </label>
                    <input
                      type="text"
                      value={focusKeyword}
                      onChange={(e) => handleFocusKeywordChange(e.target.value)}
                      placeholder="e.g. ptmt bathroom faucets in india"
                      style={fieldStyle}
                    />
                  </div>

                  {/* SEO Title + Length Meter */}
                  <div>
                    <label style={labelStyle}>
                      <span>SEO Title (Leave blank to use Article Headline)</span>
                      <span style={{ color: titleBarColor, fontWeight: 800 }}>
                        {titleLen} / 60 chars
                      </span>
                    </label>
                    <input
                      type="text"
                      value={seoTitle}
                      onChange={(e) => setSeoTitle(e.target.value)}
                      placeholder={title || "Optimal length: 30–60 characters"}
                      style={fieldStyle}
                    />
                    <div
                      style={{
                        height: "6px",
                        borderRadius: "999px",
                        background: border,
                        marginTop: "6px",
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          height: "100%",
                          width: `${Math.min(100, (titleLen / 60) * 100)}%`,
                          background: titleBarColor,
                          transition: "width 0.2s ease, background 0.2s ease",
                        }}
                      />
                    </div>
                  </div>

                  {/* URL Slug */}
                  <div>
                    <label style={labelStyle}>
                      <span>URL Slug</span>
                      {slugTouched && (
                        <button
                          type="button"
                          onClick={() => {
                            setSlugTouched(false);
                            setSlug(slugifyBlogText(focusKeyword || title));
                          }}
                          style={{
                            background: "none",
                            border: "none",
                            color: brandBlue,
                            fontSize: "11px",
                            fontWeight: 700,
                            cursor: "pointer",
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "4px",
                          }}
                        >
                          <RotateCcw size={11} /> Auto-generate
                        </button>
                      )}
                    </label>
                    <div style={{ display: "flex", alignItems: "center" }}>
                      <span
                        style={{
                          height: "40px",
                          padding: "0 12px",
                          display: "inline-flex",
                          alignItems: "center",
                          background: surfaceBg,
                          border: `1px solid ${inputBorder}`,
                          borderRight: "none",
                          borderRadius: "8px 0 0 8px",
                          fontSize: "12.5px",
                          color: textMuted,
                          whiteSpace: "nowrap",
                        }}
                      >
                        rnvalves.com/blogs/
                      </span>
                      <input
                        type="text"
                        value={slug}
                        onChange={(e) => {
                          setSlugTouched(true);
                          setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, "-"));
                        }}
                        placeholder="ptmt-bathroom-faucets-guide"
                        style={{
                          ...fieldStyle,
                          borderRadius: "0 8px 8px 0",
                          fontFamily: "monospace",
                          fontSize: "13px",
                        }}
                      />
                    </div>
                  </div>

                  {/* Meta Description + Length Meter */}
                  <div>
                    <label style={labelStyle}>
                      <span>Meta Description</span>
                      <span style={{ color: descBarColor, fontWeight: 800 }}>
                        {descLen} / 156 chars
                      </span>
                    </label>
                    <textarea
                      rows={3}
                      value={metaDescription}
                      onChange={(e) => setMetaDescription(e.target.value)}
                      placeholder="Write an enticing 120–156 character Google search description including your focus keyphrase..."
                      style={{
                        ...fieldStyle,
                        height: "auto",
                        minHeight: "76px",
                        padding: "10px 12px",
                        resize: "vertical",
                        lineHeight: 1.5,
                      }}
                    />
                    <div
                      style={{
                        height: "6px",
                        borderRadius: "999px",
                        background: border,
                        marginTop: "6px",
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          height: "100%",
                          width: `${Math.min(100, (descLen / 156) * 100)}%`,
                          background: descBarColor,
                          transition: "width 0.2s ease, background 0.2s ease",
                        }}
                      />
                    </div>
                  </div>

                  {/* Google SERP Preview */}
                  <div style={{ paddingTop: "6px" }}>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        marginBottom: "10px",
                      }}
                    >
                      <span style={{ fontSize: "13.5px", fontWeight: 800, color: textMain }}>
                        Google Search Appearance Preview
                      </span>
                      <div style={{ display: "inline-flex", gap: "6px" }}>
                        <button
                          type="button"
                          onClick={() => setSerpDevice("desktop")}
                          style={{
                            ...toolbarBtnStyle,
                            height: "30px",
                            background: serpDevice === "desktop" ? brandBlue : cardBg,
                            color: serpDevice === "desktop" ? "#FFFFFF" : textMuted,
                            borderColor: serpDevice === "desktop" ? brandBlue : border,
                          }}
                        >
                          <Monitor size={13} /> Desktop
                        </button>
                        <button
                          type="button"
                          onClick={() => setSerpDevice("mobile")}
                          style={{
                            ...toolbarBtnStyle,
                            height: "30px",
                            background: serpDevice === "mobile" ? brandBlue : cardBg,
                            color: serpDevice === "mobile" ? "#FFFFFF" : textMuted,
                            borderColor: serpDevice === "mobile" ? brandBlue : border,
                          }}
                        >
                          <Smartphone size={13} /> Mobile
                        </button>
                      </div>
                    </div>

                    <div
                      style={{
                        border: `1px solid ${border}`,
                        borderRadius: "12px",
                        padding: "16px 18px",
                        background: isDark ? "#12161E" : "#FFFFFF",
                        maxWidth: serpDevice === "mobile" ? "380px" : "100%",
                        transition: "max-width 0.25s ease",
                        boxShadow: isDark ? "none" : "0 2px 8px rgba(15, 23, 42, 0.05)",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "6px" }}>
                        <div
                          style={{
                            width: "26px",
                            height: "26px",
                            borderRadius: "50%",
                            background: "#0077B6",
                            color: "#FFFFFF",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: "11px",
                            fontWeight: 800,
                            flexShrink: 0,
                          }}
                        >
                          RN
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: "13px", fontWeight: 600, color: textMain, lineHeight: 1.2 }}>
                            RN Valves &amp; Faucets
                          </div>
                          <div
                            style={{
                              fontSize: "11.5px",
                              color: textMuted,
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {analysis.effectiveUrl}
                          </div>
                        </div>
                      </div>
                      <div
                        style={{
                          fontSize: serpDevice === "mobile" ? "17px" : "19px",
                          fontWeight: 600,
                          color: isDark ? "#8AB4F8" : "#1A0DAB",
                          lineHeight: 1.3,
                          marginBottom: "5px",
                          overflowWrap: "anywhere",
                        }}
                      >
                        {(analysis.effectiveTitle || "Your Blog Post SEO Title Appears Here").slice(0, 62)}
                        {(analysis.effectiveTitle || "").length > 62 ? "…" : ""}
                      </div>
                      <div
                        style={{
                          fontSize: "13px",
                          color: isDark ? "#BDC1C6" : "#4D5156",
                          lineHeight: 1.5,
                          overflowWrap: "anywhere",
                        }}
                      >
                        <span style={{ color: textMuted }}>{publishedAt} — </span>
                        {(
                          analysis.effectiveDescription ||
                          "Write a clear, keyword-rich meta description to boost click-through rates in Google Search."
                        ).slice(0, 158)}
                        {(analysis.effectiveDescription || "").length > 158 ? "…" : ""}
                      </div>
                    </div>
                  </div>

                  {/* Live SEO Analysis Meter + Checklist */}
                  <div style={{ paddingTop: "8px", borderTop: `1px solid ${border}` }}>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        marginBottom: "8px",
                      }}
                    >
                      <span style={{ fontSize: "14px", fontWeight: 800, color: textMain }}>
                        SEO Analysis Checklist
                      </span>
                      <span
                        style={{
                          fontSize: "13px",
                          fontWeight: 800,
                          color: scoreColor(analysis.seoScore),
                        }}
                      >
                        {analysis.seoScore}/100 ({analysis.seoRating})
                      </span>
                    </div>
                    <div
                      style={{
                        height: "8px",
                        borderRadius: "999px",
                        background: border,
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          height: "100%",
                          width: `${analysis.seoScore}%`,
                          background: scoreColor(analysis.seoScore),
                          transition: "width 0.25s ease",
                        }}
                      />
                    </div>
                    {renderCheckGroups("seo", analysis.seoChecks)}
                  </div>
                </div>
              )}

              {/* TAB 2: READABILITY PANEL */}
              {seoTab === "readability" && (
                <div style={{ padding: "22px 24px" }}>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      marginBottom: "8px",
                    }}
                  >
                    <span style={{ fontSize: "15px", fontWeight: 800, color: textMain }}>
                      Readability Analysis (English + Hindi/Hinglish)
                    </span>
                    <span
                      style={{
                        fontSize: "13.5px",
                        fontWeight: 800,
                        color: scoreColor(analysis.readabilityScore),
                      }}
                    >
                      {analysis.readabilityScore}/100 ({analysis.readabilityRating})
                    </span>
                  </div>
                  <div
                    style={{
                      height: "8px",
                      borderRadius: "999px",
                      background: border,
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        height: "100%",
                        width: `${analysis.readabilityScore}%`,
                        background: scoreColor(analysis.readabilityScore),
                        transition: "width 0.25s ease",
                      }}
                    />
                  </div>
                  {renderCheckGroups("read", analysis.readabilityChecks)}
                </div>
              )}

              {/* TAB 3: SCHEMA & TECHNICAL SEO */}
              {seoTab === "schema" && (
                <div style={{ padding: "22px 24px", display: "flex", flexDirection: "column", gap: "16px" }}>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 220px", gap: "14px" }}>
                    <div>
                      <label style={labelStyle}>
                        <span>Canonical URL (Optional — auto-defaults to RN Valves URL)</span>
                      </label>
                      <input
                        type="url"
                        value={canonicalUrl}
                        onChange={(e) => setCanonicalUrl(e.target.value)}
                        placeholder={`https://rnvalves.com/blogs/${slug || "your-post-slug"}`}
                        style={fieldStyle}
                      />
                    </div>
                    <div>
                      <label style={labelStyle}>Search Visibility (Robots)</label>
                      <select
                        value={robots}
                        onChange={(e) => setRobots(e.target.value)}
                        style={fieldStyle}
                      >
                        <option value="index, follow">index, follow</option>
                        <option value="noindex, follow">noindex, follow</option>
                        <option value="noindex, nofollow">noindex, nofollow</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        marginBottom: "8px",
                      }}
                    >
                      <span style={{ fontSize: "13px", fontWeight: 800, color: textMain }}>
                        Live Meta Tags &amp; BlogPosting JSON-LD Schema (Auto-injected on /blogs/[slug])
                      </span>
                      <button
                        type="button"
                        onClick={handleCopySchema}
                        style={{
                          ...toolbarBtnStyle,
                          color: brandBlue,
                          borderColor: brandBlue,
                        }}
                      >
                        {copiedSchema ? <Check size={13} color="#16A34A" /> : <Copy size={13} />}
                        <span>{copiedSchema ? "Copied!" : "Copy Schema"}</span>
                      </button>
                    </div>
                    <pre
                      style={{
                        margin: 0,
                        padding: "14px 16px",
                        borderRadius: "10px",
                        border: `1px solid ${border}`,
                        background: isDark ? "#090D12" : "#0F172A",
                        color: "#E2E8F0",
                        fontSize: "12px",
                        lineHeight: 1.55,
                        overflowX: "auto",
                        maxHeight: "320px",
                      }}
                    >
                      {analysis.schemaSnippet}
                    </pre>
                  </div>
                </div>
              )}

              {/* TAB 4: SOCIAL PREVIEW */}
              {seoTab === "social" && (
                <div style={{ padding: "22px 24px" }}>
                  <p style={{ margin: "0 0 14px", fontSize: "13px", color: textMuted }}>
                    Live Open Graph &amp; Twitter Card preview when shared on WhatsApp, LinkedIn, Facebook, or X:
                  </p>
                  <div
                    style={{
                      maxWidth: "520px",
                      border: `1px solid ${border}`,
                      borderRadius: "12px",
                      overflow: "hidden",
                      background: surfaceBg,
                      boxShadow: isDark ? "none" : "0 4px 16px rgba(15, 23, 42, 0.08)",
                    }}
                  >
                    <div
                      style={{
                        width: "100%",
                        aspectRatio: "16 / 9",
                        background: isDark ? "#161B22" : "#E2E8F0",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        overflow: "hidden",
                      }}
                    >
                      {image ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={image}
                          alt={imageAlt || title}
                          style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                        />
                      ) : (
                        <span style={{ fontSize: "13px", color: textMuted, fontWeight: 600 }}>
                          Upload a Featured Image in the right sidebar to preview
                        </span>
                      )}
                    </div>
                    <div style={{ padding: "14px 16px", background: cardBg }}>
                      <div
                        style={{
                          fontSize: "11px",
                          fontWeight: 700,
                          textTransform: "uppercase",
                          letterSpacing: "0.06em",
                          color: textMuted,
                          display: "flex",
                          alignItems: "center",
                          gap: "5px",
                          marginBottom: "4px",
                        }}
                      >
                        <Globe size={11} /> RNVALVES.COM
                      </div>
                      <div style={{ fontSize: "16px", fontWeight: 800, color: textMain, lineHeight: 1.35 }}>
                        {analysis.effectiveTitle || "Your Blog Post Title"}
                      </div>
                      <div
                        style={{
                          fontSize: "13px",
                          color: textMuted,
                          marginTop: "5px",
                          lineHeight: 1.45,
                        }}
                      >
                        {(
                          analysis.effectiveDescription ||
                          "Meta description preview for social shares."
                        ).slice(0, 150)}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </section>
          </div>

          {/* ══════════════════════════════════════════════════════════
              RIGHT COLUMN: LIVE SCORECARD + PUBLISHING + FEATURED IMAGE
          ══════════════════════════════════════════════════════════ */}
          <aside style={{ display: "flex", flexDirection: "column", gap: "18px", minWidth: 0 }}>
            {/* Widget 1: Live Dual SEO & Readability Scorecard */}
            <div
              style={{
                background: cardBg,
                border: `1px solid ${border}`,
                borderRadius: "14px",
                padding: "18px",
                boxShadow: isDark ? "none" : "0 1px 4px rgba(15, 23, 42, 0.04)",
              }}
            >
              <div
                style={{
                  fontSize: "12px",
                  fontWeight: 800,
                  textTransform: "uppercase",
                  letterSpacing: "0.06em",
                  color: brandBlue,
                  marginBottom: "12px",
                }}
              >
                Live Quality Scorecard
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                {[
                  {
                    label: "SEO Score",
                    score: analysis.seoScore,
                    rating: analysis.seoRating,
                    onClick: () => setSeoTab("seo"),
                  },
                  {
                    label: "Readability",
                    score: analysis.readabilityScore,
                    rating: analysis.readabilityRating,
                    onClick: () => setSeoTab("readability"),
                  },
                ].map((card) => {
                  const col = scoreColor(card.score);
                  return (
                    <button
                      key={card.label}
                      type="button"
                      onClick={card.onClick}
                      style={{
                        padding: "12px",
                        borderRadius: "10px",
                        border: `1px solid ${col}44`,
                        background: `${col}12`,
                        textAlign: "left",
                        cursor: "pointer",
                      }}
                    >
                      <div style={{ fontSize: "11.5px", fontWeight: 700, color: textMuted }}>
                        {card.label}
                      </div>
                      <div style={{ fontSize: "24px", fontWeight: 800, color: col, lineHeight: 1.2, marginTop: "2px" }}>
                        {card.score}
                        <span style={{ fontSize: "12px", fontWeight: 600 }}>/100</span>
                      </div>
                      <div style={{ fontSize: "11px", fontWeight: 700, color: col, marginTop: "2px" }}>
                        {card.rating}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Widget 2: Publishing Settings */}
            <div
              style={{
                background: cardBg,
                border: `1px solid ${border}`,
                borderRadius: "14px",
                padding: "18px 20px",
                display: "flex",
                flexDirection: "column",
                gap: "14px",
                boxShadow: isDark ? "none" : "0 1px 4px rgba(15, 23, 42, 0.04)",
              }}
            >
              <div
                style={{
                  fontSize: "12px",
                  fontWeight: 800,
                  textTransform: "uppercase",
                  letterSpacing: "0.06em",
                  color: brandBlue,
                  paddingBottom: "8px",
                  borderBottom: `1px solid ${border}`,
                }}
              >
                Publishing Settings
              </div>

              <div>
                <label style={labelStyle}>Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as any)}
                  style={fieldStyle}
                >
                  <option value="Published">Published (Live)</option>
                  <option value="Draft">Draft (Hidden)</option>
                  <option value="Pending Review">Pending Review</option>
                </select>
              </div>

              <div>
                <label style={labelStyle}>Publish Date</label>
                <input
                  type="date"
                  value={publishedAt}
                  onChange={(e) => setPublishedAt(e.target.value)}
                  style={fieldStyle}
                />
              </div>

              <div>
                <label style={labelStyle}>Author</label>
                <input
                  type="text"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="RN Architectural Team"
                  style={fieldStyle}
                />
              </div>

              <div>
                <label style={labelStyle}>Category</label>
                <input
                  type="text"
                  list="rn-blog-categories-list"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="Bath Design & Care"
                  style={fieldStyle}
                />
                <datalist id="rn-blog-categories-list">
                  {BLOG_CATEGORIES.map((c) => (
                    <option key={c} value={c} />
                  ))}
                </datalist>
              </div>

              <div>
                <label style={labelStyle}>Tags (comma separated)</label>
                <input
                  type="text"
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  placeholder="ptmt faucets, bathroom taps, indian homes"
                  style={fieldStyle}
                />
                {tagChips.length > 0 && (
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginTop: "8px" }}>
                    {tagChips.map((t, i) => (
                      <span
                        key={`${t}-${i}`}
                        style={{
                          padding: "2px 8px",
                          borderRadius: "999px",
                          background: surfaceBg,
                          border: `1px solid ${border}`,
                          fontSize: "11px",
                          fontWeight: 600,
                          color: textMain,
                        }}
                      >
                        #{t}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Widget 3: Featured Image + Alt Text */}
            <div
              style={{
                background: cardBg,
                border: `1px solid ${border}`,
                borderRadius: "14px",
                padding: "18px 20px",
                display: "flex",
                flexDirection: "column",
                gap: "12px",
                boxShadow: isDark ? "none" : "0 1px 4px rgba(15, 23, 42, 0.04)",
              }}
            >
              <div
                style={{
                  fontSize: "12px",
                  fontWeight: 800,
                  textTransform: "uppercase",
                  letterSpacing: "0.06em",
                  color: brandBlue,
                  paddingBottom: "8px",
                  borderBottom: `1px solid ${border}`,
                }}
              >
                Featured Cover Image
              </div>

              <input
                ref={featuredFileRef}
                type="file"
                accept="image/*"
                onChange={handleFeaturedUpload}
                style={{ display: "none" }}
              />

              {image ? (
                <div
                  style={{
                    position: "relative",
                    borderRadius: "10px",
                    overflow: "hidden",
                    border: `1px solid ${border}`,
                    aspectRatio: "16 / 9",
                    background: surfaceBg,
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={image}
                    alt={imageAlt || title || "Featured preview"}
                    style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                  />
                  <button
                    type="button"
                    onClick={() => setImage("")}
                    title="Remove featured image"
                    style={{
                      position: "absolute",
                      top: "8px",
                      right: "8px",
                      width: "30px",
                      height: "30px",
                      borderRadius: "8px",
                      border: "none",
                      background: "rgba(15, 23, 42, 0.78)",
                      color: "#FFFFFF",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      cursor: "pointer",
                    }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => featuredFileRef.current?.click()}
                  style={{
                    width: "100%",
                    aspectRatio: "16 / 9",
                    borderRadius: "10px",
                    border: `2px dashed ${inputBorder}`,
                    background: surfaceBg,
                    color: textMuted,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "8px",
                    cursor: "pointer",
                  }}
                >
                  <Upload size={22} color={brandBlue} />
                  <span style={{ fontSize: "13px", fontWeight: 700, color: textMain }}>
                    {uploadingFeatured ? "Uploading to R2 CDN..." : "Upload Featured Cover"}
                  </span>
                  <span style={{ fontSize: "11px" }}>PNG, JPG, WebP (1200×630 recommended)</span>
                </button>
              )}

              <button
                type="button"
                disabled={uploadingFeatured}
                onClick={() => featuredFileRef.current?.click()}
                style={{
                  height: "36px",
                  width: "100%",
                  borderRadius: "8px",
                  border: `1px solid ${brandBlue}`,
                  background: cardBg,
                  color: brandBlue,
                  fontSize: "12.5px",
                  fontWeight: 700,
                  cursor: uploadingFeatured ? "wait" : "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "6px",
                }}
              >
                <Upload size={14} />
                <span>{uploadingFeatured ? "Uploading..." : image ? "Replace Image" : "Upload Image"}</span>
              </button>

              <div>
                <label style={labelStyle}>Or Image URL</label>
                <input
                  type="text"
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  placeholder="/api/media/website/blogs/..."
                  style={{ ...fieldStyle, height: "36px", fontSize: "12.5px" }}
                />
              </div>

              <div>
                <label style={labelStyle}>Featured Image Alt Text (SEO)</label>
                <input
                  type="text"
                  value={imageAlt}
                  onChange={(e) => setImageAlt(e.target.value)}
                  placeholder="Describe image + include focus keyphrase"
                  style={{ ...fieldStyle, height: "36px", fontSize: "12.5px" }}
                />
              </div>
            </div>
          </aside>
        </div>
      </main>

      <style>{`
        .rn-blog-studio-grid {
          display: grid;
          grid-template-columns: minmax(0, 1fr) 360px;
          gap: 20px;
          align-items: start;
        }
        @media (max-width: 1080px) {
          .rn-blog-studio-grid {
            grid-template-columns: minmax(0, 1fr);
          }
        }
        .rn-blog-editor-canvas h2 {
          font-size: 22px;
          font-weight: 800;
          margin: 20px 0 10px;
          line-height: 1.3;
        }
        .rn-blog-editor-canvas h3 {
          font-size: 18px;
          font-weight: 700;
          margin: 16px 0 8px;
          line-height: 1.35;
        }
        .rn-blog-editor-canvas h4 {
          font-size: 15.5px;
          font-weight: 700;
          margin: 14px 0 6px;
        }
        .rn-blog-editor-canvas p {
          margin: 0 0 12px;
        }
        .rn-blog-editor-canvas ul,
        .rn-blog-editor-canvas ol {
          margin: 8px 0 14px 22px;
          padding: 0;
        }
        .rn-blog-editor-canvas li {
          margin-bottom: 5px;
        }
        .rn-blog-editor-canvas blockquote {
          border-left: 3px solid #0077B6;
          margin: 12px 0;
          padding: 8px 14px;
          background: rgba(0, 119, 182, 0.06);
          border-radius: 0 6px 6px 0;
          font-style: italic;
        }
        .rn-blog-editor-canvas a {
          color: #0077B6;
          text-decoration: underline;
        }
        .rn-blog-editor-canvas img {
          max-width: 100%;
          height: auto;
          border-radius: 8px;
          margin: 10px 0;
          display: block;
        }
      `}</style>
    </div>
  );
}
