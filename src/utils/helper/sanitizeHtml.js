/**
 * Sanitizes article HTML to remove unsafe scripts, event handlers, iframes, and javascript: URIs,
 * and removes consecutive or repeated duplicate paragraphs produced by legacy editors/imports.
 */
export function sanitizeArticleHtml(rawHtml = '') {
  if (!rawHtml || typeof rawHtml !== 'string') return '';

  let clean = rawHtml
    // Strip dangerous tags and their contents
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '')
    .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '')
    .replace(/<object\b[^<]*(?:(?!<\/object>)<[^<]*)*<\/object>/gi, '')
    .replace(/<embed\b[^>]*>/gi, '')
    // Strip inline event handlers (onclick, onerror, onload, etc.)
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    // Strip javascript: and data:text/html URIs
    .replace(/(href|src)\s*=\s*(["'])\s*javascript:[^"']*\2/gi, '$1="#"')
    .replace(/(href|src)\s*=\s*(["'])\s*data:text\/html[^"']*\2/gi, '$1="#"');

  // Deduplicate repeated <p>...</p> blocks while preserving order
  const seen = new Set();
  clean = clean.replace(/<p\b[^>]*>([\s\S]*?)<\/p>/gi, (fullMatch, inner) => {
    const normalized = inner
      .replace(/<[^>]+>/g, '')
      .replace(/&nbsp;/gi, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    // Keep short spacing/formatting paragraphs, only deduplicate substantive paragraphs
    if (normalized.length < 30) return fullMatch;
    if (seen.has(normalized)) return '';
    seen.add(normalized);
    return fullMatch;
  });

  return clean.trim();
}
