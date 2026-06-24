import { resolvePath } from "./resolvePath.js";

export const buildPreview = (docs) => {
    let src = docs.html || "";
  
    // Inject CSS: replace any <link rel="stylesheet" href="styles.css"> (case-insensitive, flexible spacing)
    src = src.replace(
      /<link\s[^>]*rel=["']stylesheet["'][^>]*href=["']styles\.css["'][^>]*\/?>/gi,
      `<style>\n${docs.css || ""}\n</style>`
    );
    // Also handle href-first variant
    src = src.replace(
      /<link\s[^>]*href=["']styles\.css["'][^>]*rel=["']stylesheet["'][^>]*\/?>/gi,
      `<style>\n${docs.css || ""}\n</style>`
    );
  
    // Inject JS: replace <script src="script.js"></script>
    src = src.replace(
      /<script\s[^>]*src=["']script\.js["'][^>]*><\/script>/gi,
      `<script>\n${docs.javascript || ""}\n<\/script>`
    );
  
    return src;
  };

/* ──────────────────────────────────────────────────────────
   New file-tree-aware preview builder.
   Walks the entry HTML file's <link href>, <script src>, and
   any CSS @import statements, resolving each against the real
   virtual file tree (relative paths, nested folders) instead
   of matching two hardcoded filenames.
   ────────────────────────────────────────────────────────── */

const LINK_TAG_RE = /<link\b[^>]*>/gi;
const SCRIPT_TAG_RE = /<script\b[^>]*src=["']([^"']+)["'][^>]*>\s*<\/script>/gi;
const REL_STYLESHEET_RE = /rel=["']stylesheet["']/i;
const HREF_RE = /href=["']([^"']+)["']/i;
const CSS_IMPORT_RE = /@import\s+(?:url\()?["']([^"')]+)["']\)?\s*;?/gi;

const getFile = (files, path) => {
  const entry = files[path];
  return entry && entry.type === "file" ? entry : null;
};

/* Inlines @import statements inside a CSS string, recursively,
   resolving each import relative to the CSS file that contains it. */
const inlineCssImports = (files, cssFilePath, cssContent, seen) => {
  return cssContent.replace(CSS_IMPORT_RE, (match, ref) => {
    const resolved = resolvePath(cssFilePath, ref);
    if (!resolved || seen.has(resolved)) return ""; // skip external / circular
    const file = getFile(files, resolved);
    if (!file) return `/* could not resolve @import "${ref}" */`;
    seen.add(resolved);
    return inlineCssImports(files, resolved, file.content || "", seen);
  });
};

export const buildPreviewFromFiles = (files, entryFile) => {
  const entry = getFile(files, entryFile);
  if (!entry) return "<!-- entry file not found -->";

  let html = entry.content || "";

  // 1. Inline stylesheet <link> tags
  html = html.replace(LINK_TAG_RE, (tag) => {
    if (!REL_STYLESHEET_RE.test(tag)) return tag; // not a stylesheet link, leave as-is
    const hrefMatch = tag.match(HREF_RE);
    if (!hrefMatch) return tag;
    const resolved = resolvePath(entryFile, hrefMatch[1]);
    if (!resolved) return tag; // external URL, leave it for the browser to fetch
    const file = getFile(files, resolved);
    if (!file) return `<!-- could not resolve "${hrefMatch[1]}" -->`;
    const css = inlineCssImports(files, resolved, file.content || "", new Set([resolved]));
    return `<style>\n${css}\n</style>`;
  });

  // 2. Inline <script src="..."> tags
  html = html.replace(SCRIPT_TAG_RE, (tag, src) => {
    const resolved = resolvePath(entryFile, src);
    if (!resolved) return tag; // external script, leave it
    const file = getFile(files, resolved);
    if (!file) return `<!-- could not resolve "${src}" -->`;
    return `<script>\n${file.content || ""}\n<\/script>`;
  });

  return html;
};