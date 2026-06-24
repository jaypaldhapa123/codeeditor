import { DEFAULT_DOCS } from "./defaultDocs.js";

/* ──────────────────────────────────────────────────────────
   Default project seed, in the new { path: entry } file-tree
   shape. Reuses your existing DEFAULT_DOCS content so the
   starting HTML/CSS/JS the user sees is unchanged.
   ────────────────────────────────────────────────────────── */
export const DEFAULT_FILES = {
  "index.html": { type: "file", content: DEFAULT_DOCS.html },
  "styles.css": { type: "file", content: DEFAULT_DOCS.css },
  "script.js": { type: "file", content: DEFAULT_DOCS.javascript },
};

export const DEFAULT_ENTRY_FILE = "index.html";
export const DEFAULT_OPEN_TABS = ["index.html"];
