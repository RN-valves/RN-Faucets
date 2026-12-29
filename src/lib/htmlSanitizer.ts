/**
 * Lightweight, universal HTML sanitizer for blog articles and admin news previews.
 * Strips executable tags, inline event handlers, and dangerous URL protocols
 * while preserving safe editorial markup (headings, tables, lists, links, images).
 */
export function sanitizeHtmlContent(rawHtml?: string | null): string {
  if (!rawHtml || typeof rawHtml !== "string") return "";

  let clean = rawHtml;

  // 1. Remove dangerous paired elements completely (including their inner content)
  clean = clean.replace(
    /<\s*(script|iframe|object|embed|applet|style|form|input|button|textarea|select|svg|math|template|noscript)\b[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi,
    ""
  );

  // 2. Remove standalone / self-closing dangerous tags
  clean = clean.replace(
    /<\s*\/?\s*(script|iframe|object|embed|applet|style|form|input|button|textarea|select|meta|link|base|svg|math|template)\b[^>]*\/?>/gi,
    ""
  );

  // 3. Remove HTML comments (can conceal conditional/script tricks)
  clean = clean.replace(/<!--[\s\S]*?-->/g, "");

  // 4. Strip inline event handler attributes (onclick, onerror, onload, etc.)
  clean = clean.replace(
    /\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi,
    ""
  );

  // 5. Strip dangerous protocols in href / src / xlink:href / poster / action
  clean = clean.replace(
    /\s+(href|src|xlink:href|poster|action|formaction)\s*=\s*(?:"\s*(?:javascript|vbscript|data:text\/html)[^"]*"|'\s*(?:javascript|vbscript|data:text\/html)[^']*'|(?:javascript|vbscript|data:text\/html)[^\s>]*)/gi,
    ' $1="#"'
  );

  // 6. Strip CSS expression() / url(javascript:...) inside inline style attributes
  clean = clean.replace(
    /style\s*=\s*("[^"]*(?:expression\s*\(|javascript:|behavior\s*:|-moz-binding)[^"]*"|'[^']*(?:expression\s*\(|javascript:|behavior\s*:|-moz-binding)[^']*')/gi,
    ""
  );

  return clean;
}
