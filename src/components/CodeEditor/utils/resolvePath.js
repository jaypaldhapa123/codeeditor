import { getParentPath } from "./fileSystem.js";

/* ──────────────────────────────────────────────────────────
   Resolves a relative reference (e.g. "./styles.css",
   "../shared/script.js", "utils/helpers.js") against the
   path of the file that references it, into an absolute
   path inside the virtual file tree.
   ────────────────────────────────────────────────────────── */
export const resolvePath = (fromFilePath, relativeRef) => {
  // strip query/hash like a browser would (href="x.css?v=1")
  const clean = relativeRef.split(/[?#]/)[0];
  if (!clean || /^(https?:)?\/\//i.test(clean) || clean.startsWith("data:")) {
    return null; // external URL / data URI — nothing to resolve locally
  }

  const baseDir = getParentPath(fromFilePath);
  const baseParts = baseDir ? baseDir.split("/") : [];
  const refParts = clean.replace(/^\.\//, "").split("/");

  const stack = [...baseParts];
  for (const part of refParts) {
    if (part === "" || part === ".") continue;
    if (part === "..") stack.pop();
    else stack.push(part);
  }
  return stack.join("/");
};
