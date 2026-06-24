/* ──────────────────────────────────────────────────────────
   Virtual file system model
   ----------------------------------------------------------
   files: {
     "<path>": { type: "file",   content: "..." },
     "<path>": { type: "folder" },
   }
   Paths are "/"-joined, no leading slash, e.g.:
     "index.html"
     "src/script.js"
     "src/utils/helpers.js"
   Folders are implicit from file paths AND can also exist as
   explicit empty-folder entries (type: "folder") so an empty
   folder the user created still shows up in the tree.
   ────────────────────────────────────────────────────────── */

export const joinPath = (parent, name) => (parent ? `${parent}/${name}` : name);

export const getParentPath = (path) => {
  const idx = path.lastIndexOf("/");
  return idx === -1 ? "" : path.slice(0, idx);
};

export const getBaseName = (path) => {
  const idx = path.lastIndexOf("/");
  return idx === -1 ? path : path.slice(idx + 1);
};

/* Build a nested tree structure (for rendering) from the flat files map. */
export const buildTree = (files) => {
  const root = { name: "", path: "", type: "folder", children: [] };
  const nodeByPath = { "": root };

  const ensureFolder = (path) => {
    if (nodeByPath[path]) return nodeByPath[path];
    const parentPath = getParentPath(path);
    const parent = ensureFolder(parentPath);
    const node = { name: getBaseName(path), path, type: "folder", children: [] };
    nodeByPath[path] = node;
    parent.children.push(node);
    return node;
  };

  // Sort paths so parents are created before children encountered out of order
  const paths = Object.keys(files).sort();

  for (const path of paths) {
    const entry = files[path];
    if (entry.type === "folder") {
      ensureFolder(path);
    } else {
      const parent = ensureFolder(getParentPath(path));
      parent.children.push({ name: getBaseName(path), path, type: "file" });
    }
  }

  const sortChildren = (node) => {
    node.children.sort((a, b) => {
      if (a.type !== b.type) return a.type === "folder" ? -1 : 1;
      return a.name.localeCompare(b.name, undefined, { sensitivity: "base" });
    });
    node.children.forEach((c) => c.type === "folder" && sortChildren(c));
  };
  sortChildren(root);

  return root;
};

/* Returns a unique filename like "untitled.js", "untitled2.js"... inside parentPath */
export const getUniqueName = (files, parentPath, baseName) => {
  const existing = new Set(
    Object.keys(files)
      .filter((p) => getParentPath(p) === parentPath)
      .map((p) => getBaseName(p))
  );
  if (!existing.has(baseName)) return baseName;

  const dot = baseName.lastIndexOf(".");
  const stem = dot === -1 ? baseName : baseName.slice(0, dot);
  const ext = dot === -1 ? "" : baseName.slice(dot);
  let i = 2;
  while (existing.has(`${stem}${i}${ext}`)) i++;
  return `${stem}${i}${ext}`;
};

/* Returns true if `path` is the same as, or inside, `folderPath` */
export const isWithin = (path, folderPath) =>
  path === folderPath || path.startsWith(`${folderPath}/`);

/* Renames a file/folder (and, if it's a folder, every descendant path) */
export const renamePath = (files, oldPath, newPath) => {
  const next = {};
  for (const [path, entry] of Object.entries(files)) {
    if (path === oldPath) {
      next[newPath] = entry;
    } else if (isWithin(path, oldPath)) {
      next[newPath + path.slice(oldPath.length)] = entry;
    } else {
      next[path] = entry;
    }
  }
  return next;
};

/* Deletes a file/folder and (if folder) all descendants */
export const deletePath = (files, path) => {
  const next = {};
  for (const [p, entry] of Object.entries(files)) {
    if (!isWithin(p, path)) next[p] = entry;
  }
  return next;
};
