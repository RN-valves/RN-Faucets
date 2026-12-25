export type CheckSeverity = 0 | 1 | 2; // 0 = Problem (Red), 1 = Improvement (Amber), 2 = Good (Green)

export interface SeoCheckItem {
  level: CheckSeverity;
  text: string;
}

export interface BlogSeoInput {
  title: string;
  seoTitle: string;
  slug: string;
  focusKeyword: string;
  metaDescription: string;
  summary: string;
  contentHtml: string;
  canonicalUrl: string;
  robots: string;
  publishedAt: string;
  author: string;
  category: string;
  tags: string;
  image: string;
  imageAlt: string;
}

export interface BlogSeoAnalysis {
  seoScore: number;
  readabilityScore: number;
  seoRating: "Good" | "OK" | "Needs work";
  readabilityRating: "Good" | "OK" | "Needs work";
  seoChecks: SeoCheckItem[];
  readabilityChecks: SeoCheckItem[];
  wordCount: number;
  charCount: number;
  readingMinutes: number;
  headingCount: number;
  internalLinks: number;
  externalLinks: number;
  imageCount: number;
  keywordCount: number;
  keywordDensity: number;
  effectiveTitle: string;
  effectiveDescription: string;
  effectiveUrl: string;
  schemaSnippet: string;
}

export function extractWords(str: string): string[] {
  return str.match(/[\p{L}\p{M}\p{N}'’]+/gu) || [];
}

export function slugifyBlogText(str: string): string {
  return extractWords(str.toLowerCase())
    .join("-")
    .replace(/[^a-z0-9-]+/g, "")
    .replace(/-+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

function escapeHtmlAttr(str: string): string {
  return str.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c] || c));
}

function stripTagsToText(html: string): string {
  return html
    .replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/gi, " ")
    .replace(/<\/(p|div|h1|h2|h3|h4|li|br|tr)>/gi, "\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/[ \t]+/g, " ")
    .trim();
}

export function analyzeBlogSeo(input: BlogSeoInput): BlogSeoAnalysis {
  const html = input.contentHtml || "";
  const plainText = stripTagsToText(html);
  const words = extractWords(plainText);
  const wordCount = words.length;
  const charCount = plainText.length;
  const readingMinutes = Math.max(1, Math.ceil(wordCount / 200));

  const low = (s: string) => String(s || "").toLowerCase();
  const kw = low(input.focusKeyword).trim();
  const hasKw = (s: string) => Boolean(kw && low(s).includes(kw));

  const effectiveTitle = (input.seoTitle || input.title || "").trim();
  const effectiveDescription = (input.metaDescription || input.summary || "").trim();
  const cleanSlug = (input.slug || slugifyBlogText(input.title) || "your-post-slug").trim();
  const defaultUrl = `https://rnvalves.com/blogs/${cleanSlug}`;
  const effectiveUrl = (input.canonicalUrl || "").trim() || defaultUrl;

  const paragraphs = plainText
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  // Extract headings (H2, H3, H4)
  const headingMatches = Array.from(html.matchAll(/<h([234])[^>]*>([\s\S]*?)<\/h\1>/gi));
  const headingTexts = headingMatches.map((m) => stripTagsToText(m[2] || ""));
  const headingCount = headingTexts.length;

  // Extract links
  const linkMatches = Array.from(html.matchAll(/<a\b[^>]*href=["']([^"']+)["'][^>]*>/gi));
  let internalLinks = 0;
  let externalLinks = 0;
  for (const m of linkMatches) {
    const href = (m[1] || "").trim();
    if (!href || href.startsWith("#")) continue;
    if (
      href.startsWith("/") ||
      /^https?:\/\/(www\.)?rnvalves\.com(\/|$)/i.test(href)
    ) {
      internalLinks++;
    } else if (/^https?:\/\//i.test(href)) {
      externalLinks++;
    }
  }

  // Extract inline images & alt texts
  const imgMatches = Array.from(html.matchAll(/<img\b[^>]*>/gi));
  const inlineAlts = imgMatches.map((m) => {
    const altMatch = m[0].match(/\balt=["']([^"']*)["']/i);
    return altMatch ? altMatch[1] : "";
  });
  const allAlts = [...inlineAlts, ...(input.image ? [input.imageAlt || ""] : [])];
  const imageCount = imgMatches.length + (input.image ? 1 : 0);

  // Keyword count & density
  const keywordCount = kw ? Math.max(0, low(plainText).split(kw).length - 1) : 0;
  const kwWordsLen = extractWords(kw).length || 1;
  const keywordDensity = wordCount > 0 ? ((keywordCount * kwWordsLen) / wordCount) * 100 : 0;

  const check = (ok: boolean, goodMsg: string, badMsg: string, warn?: boolean): SeoCheckItem => ({
    level: ok ? 2 : warn ? 1 : 0,
    text: ok ? goodMsg : badMsg,
  });

  const kwSlug = slugifyBlogText(kw);

  const seoChecks: SeoCheckItem[] = [
    check(
      Boolean(kw),
      `Focus keyphrase "${input.focusKeyword.trim()}" is set`,
      "Set a Focus Keyphrase so SEO checks can analyze your article"
    ),
    check(
      hasKw(effectiveTitle),
      "Focus keyphrase appears in the SEO Title",
      "Include your focus keyphrase in the SEO Title"
    ),
    check(
      effectiveTitle.length >= 30 && effectiveTitle.length <= 60,
      `SEO Title length (${effectiveTitle.length} chars) is optimal (30–60)`,
      effectiveTitle.length > 60
        ? `SEO Title is ${effectiveTitle.length} chars — shorten under 60 chars to avoid Google truncation`
        : `SEO Title is ${effectiveTitle.length} chars — aim for 30–60 chars`,
      effectiveTitle.length > 0 && effectiveTitle.length <= 70
    ),
    check(
      hasKw(effectiveDescription),
      "Focus keyphrase appears in the Meta Description",
      "Add your focus keyphrase naturally inside the Meta Description"
    ),
    check(
      effectiveDescription.length >= 120 && effectiveDescription.length <= 156,
      `Meta Description length (${effectiveDescription.length} chars) is optimal (120–156)`,
      effectiveDescription.length > 156
        ? `Meta Description is ${effectiveDescription.length} chars — trim under 156 chars`
        : `Meta Description is ${effectiveDescription.length} chars — target 120–156 chars`,
      effectiveDescription.length >= 70 && effectiveDescription.length <= 170
    ),
    check(
      Boolean(kwSlug && low(cleanSlug).includes(kwSlug)),
      "Focus keyphrase appears in the URL Slug",
      "Include your focus keyphrase inside the URL Slug"
    ),
    check(
      hasKw(paragraphs[0] || ""),
      "Focus keyphrase appears in the opening paragraph",
      "Mention your focus keyphrase in the first introduction paragraph"
    ),
    check(
      headingTexts.some((h) => hasKw(h)),
      "Focus keyphrase appears in at least one H2/H3 subheading",
      "Add your focus keyphrase to an H2 or H3 subheading",
      headingCount > 0
    ),
    check(
      keywordDensity >= 0.5 && keywordDensity <= 3.0,
      `Keyphrase density is ${keywordDensity.toFixed(1)}% (${keywordCount}×) — ideal 0.5%–3%`,
      keywordDensity > 3.0
        ? `Keyphrase density is ${keywordDensity.toFixed(1)}% — reduce slightly to avoid keyword stuffing`
        : `Keyphrase density is ${keywordDensity.toFixed(1)}% (${keywordCount}×) — aim for 0.5%–3%`,
      keywordCount > 0
    ),
    check(
      wordCount >= 300,
      `Strong article depth (${wordCount} words, ~${readingMinutes} min read)`,
      `Article has ${wordCount} words — write at least 300 words for better search rankings`,
      wordCount >= 180
    ),
    check(
      internalLinks > 0,
      `Contains ${internalLinks} internal RN Valves link${internalLinks > 1 ? "s" : ""}`,
      "Add at least 1 internal link to an RN Valves product, collection, or guide (e.g. /faucets/ptmt-taps-or-faucets)"
    ),
    check(
      externalLinks > 0,
      `Contains ${externalLinks} external reference link${externalLinks > 1 ? "s" : ""}`,
      "Consider adding 1 helpful external reference link for authority",
      true
    ),
    check(
      allAlts.some((a) => hasKw(a)),
      "Image alt attribute includes the focus keyphrase",
      imageCount > 0
        ? "Add your focus keyphrase into the Featured Image Alt Text or an inline image alt"
        : "Upload a Featured Image and add descriptive Alt Text with your focus keyphrase",
      imageCount > 0
    ),
  ];

  // Readability checks
  const sentences = paragraphs
    .flatMap((p) => p.split(/[.!?।]+/))
    .map((s) => extractWords(s))
    .filter((arr) => arr.length > 0);

  const longSentenceRatio =
    sentences.length > 0
      ? (sentences.filter((s) => s.length > 20).length / sentences.length) * 100
      : 0;

  const transitionRegex =
    /\b(however|also|because|therefore|for example|finally|furthermore|moreover|instead|meanwhile|consequently|overall|additionally|firstly|secondly|but|so|lekin|isliye|kyunki|jaise|saath hi|phir|balke)\b|लेकिन|इसलिए|क्योंकि|जैसे|साथ ही/i;
  const transitionRatio =
    sentences.length > 0
      ? (sentences.filter((s) => transitionRegex.test(s.join(" "))).length / sentences.length) * 100
      : 0;

  // Max words between headings
  const chunksBetweenHeadings = html.split(/<h[234][^>]*>[\s\S]*?<\/h[234]>/i);
  const maxSectionWords = chunksBetweenHeadings.reduce((max, chunk) => {
    const wc = extractWords(stripTagsToText(chunk)).length;
    return Math.max(max, wc);
  }, 0);

  const hasListOrQuote = /<(ul|ol|blockquote)\b/i.test(html);

  const readabilityChecks: SeoCheckItem[] = [
    check(
      longSentenceRatio <= 25,
      `Sentence length is crisp (${longSentenceRatio.toFixed(0)}% over 20 words)`,
      `${longSentenceRatio.toFixed(0)}% of sentences exceed 20 words — break long sentences for easier reading`,
      longSentenceRatio <= 40
    ),
    check(
      paragraphs.every((p) => extractWords(p).length <= 150),
      "All paragraphs are concise (under 150 words)",
      "Split paragraphs longer than 150 words into shorter, scannable blocks"
    ),
    check(
      maxSectionWords <= 300,
      `Good subheading distribution (max ${maxSectionWords} words per section)`,
      `A section has ${maxSectionWords} words without a heading — add an H2/H3 every 250–300 words`,
      maxSectionWords <= 420
    ),
    check(
      transitionRatio >= 25,
      `Great flow with ${transitionRatio.toFixed(0)}% transition sentences`,
      `Only ${transitionRatio.toFixed(0)}% sentences use transition words (however, therefore, for example, also, lekin, isliye)`,
      transitionRatio >= 12
    ),
    check(
      wordCount < 350 || hasListOrQuote,
      "Uses scannable formatting (lists or callouts) for readers",
      "Add bullet points or numbered lists so readers can scan key takeaways quickly",
      true
    ),
  ];

  const calcScore = (items: SeoCheckItem[]) => {
    if (wordCount === 0 && !effectiveTitle) return 0;
    const total = items.reduce((sum, item) => sum + item.level, 0);
    return Math.round((total / (items.length * 2)) * 100);
  };

  const seoScore = calcScore(seoChecks);
  const readabilityScore = wordCount > 0 ? calcScore(readabilityChecks) : 0;

  const toRating = (score: number): "Good" | "OK" | "Needs work" =>
    score >= 75 ? "Good" : score >= 50 ? "OK" : "Needs work";

  const imageFull = input.image
    ? input.image.startsWith("http")
      ? input.image
      : `https://rnvalves.com${input.image.startsWith("/") ? "" : "/"}${input.image}`
    : "https://rnvalves.com/rn-header-logo.svg";

  const schemaObj = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: effectiveTitle || "Blog Post Title",
    description: effectiveDescription,
    image: imageFull,
    url: effectiveUrl,
    datePublished: input.publishedAt || new Date().toISOString().split("T")[0],
    author: {
      "@type": "Person",
      name: input.author || "RN Architectural Team",
    },
    publisher: {
      "@type": "Organization",
      name: "RN Valves & Faucets",
      logo: {
        "@type": "ImageObject",
        url: "https://rnvalves.com/rn-header-logo.svg",
      },
    },
    articleSection: input.category || "Bath Design & Care",
    keywords: [
      ...(input.focusKeyword ? [input.focusKeyword.trim()] : []),
      ...(input.tags
        ? input.tags
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean)
        : []),
    ].join(", "),
  };

  const schemaSnippet = `<title>${escapeHtmlAttr(effectiveTitle || "Blog Title | RN Valves & Faucets")}</title>
<meta name="description" content="${escapeHtmlAttr(effectiveDescription)}">
<meta name="robots" content="${escapeHtmlAttr(input.robots || "index, follow")}">
<link rel="canonical" href="${escapeHtmlAttr(effectiveUrl)}">
<script type="application/ld+json">
${JSON.stringify(schemaObj, null, 2).replace(/</g, "\\u003c")}
</script>`;

  return {
    seoScore,
    readabilityScore,
    seoRating: toRating(seoScore),
    readabilityRating: toRating(readabilityScore),
    seoChecks,
    readabilityChecks,
    wordCount,
    charCount,
    readingMinutes,
    headingCount,
    internalLinks,
    externalLinks,
    imageCount,
    keywordCount,
    keywordDensity,
    effectiveTitle,
    effectiveDescription,
    effectiveUrl,
    schemaSnippet,
  };
}
