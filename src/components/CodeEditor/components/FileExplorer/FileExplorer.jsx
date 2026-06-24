import React, { useState, useRef, useEffect } from "react";
import { FilePlus, FolderPlus, ChevronRight, ChevronDown } from "lucide-react";
import { FolderIcon } from "../fileIcons/index.jsx";
import { getFileType } from "../../config/fileTypes.js";
import { buildTree, joinPath, getUniqueName } from "../../utils/fileSystem.js";
import styles from "./FileExplorer.module.css";

/* A pending "creating new file/folder" row, rendered as an
   inline text input at the right position in the tree. */
function NewEntryInput({ depth, type, onConfirm, onCancel }) {
  const inputRef = useRef(null);
  useEffect(() => {
    inputRef.current?.focus();
  }, []);
  return (
    <div className={styles.row} style={{ paddingLeft: 8 + depth * 16 }}>
      <span className={styles.rowIcon}>
        {type === "folder" ? <FolderIcon /> : <span style={{ width: 16, display: "inline-block" }} />}
      </span>
      <input
        ref={inputRef}
        className={styles.renameInput}
        defaultValue=""
        placeholder={type === "folder" ? "folder name" : "file name"}
        onKeyDown={(e) => {
          if (e.key === "Enter") onConfirm(e.currentTarget.value.trim());
          if (e.key === "Escape") onCancel();
        }}
        onBlur={(e) => onConfirm(e.currentTarget.value.trim())}
      />
    </div>
  );
}

function TreeNode({
  node,
  depth,
  expanded,
  toggleExpanded,
  activeFile,
  onOpenFile,
  pendingNew,
  renamingPath,
  onStartRename,
  onConfirmRename,
  onCancelRename,
  onConfirmNew,
  onCancelNew,
  onContextMenu,
}) {
  const isFolder = node.type === "folder";
  const isOpen = isFolder && expanded.has(node.path);
  const isRenaming = renamingPath === node.path;

  const FileIconComp = isFolder ? null : getFileType(node.name).icon;

  return (
    <div>
      <div
        className={`${styles.row} ${activeFile === node.path ? styles.rowActive : ""}`}
        style={{ paddingLeft: 8 + depth * 16 }}
        onClick={() => (isFolder ? toggleExpanded(node.path) : onOpenFile(node.path))}
        onContextMenu={(e) => {
          e.preventDefault();
          onContextMenu(e, node);
        }}
      >
        {isFolder && (
          <span className={styles.chevron}>
            {isOpen ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
          </span>
        )}
        <span className={styles.rowIcon}>
          {isFolder ? <FolderIcon open={isOpen} /> : <FileIconComp />}
        </span>
        {isRenaming ? (
          <input
            className={styles.renameInput}
            defaultValue={node.name}
            autoFocus
            onFocus={(e) => e.currentTarget.select()}
            onKeyDown={(e) => {
              if (e.key === "Enter") onConfirmRename(node, e.currentTarget.value.trim());
              if (e.key === "Escape") onCancelRename();
            }}
            onBlur={(e) => onConfirmRename(node, e.currentTarget.value.trim())}
          />
        ) : (
          <span className={styles.rowLabel}>{node.name}</span>
        )}
      </div>

      {isFolder && isOpen && (
        <div>
          {node.children.map((child) => (
            <TreeNode
              key={child.path}
              node={child}
              depth={depth + 1}
              expanded={expanded}
              toggleExpanded={toggleExpanded}
              activeFile={activeFile}
              onOpenFile={onOpenFile}
              pendingNew={pendingNew}
              renamingPath={renamingPath}
              onStartRename={onStartRename}
              onConfirmRename={onConfirmRename}
              onCancelRename={onCancelRename}
              onConfirmNew={onConfirmNew}
              onCancelNew={onCancelNew}
              onContextMenu={onContextMenu}
            />
          ))}
          {pendingNew && pendingNew.parentPath === node.path && (
            <NewEntryInput
              depth={depth + 1}
              type={pendingNew.type}
              onConfirm={(name) => onConfirmNew(name)}
              onCancel={onCancelNew}
            />
          )}
        </div>
      )}
    </div>
  );
}

export default function FileExplorer({
  files,
  activeFile,
  onOpenFile,
  onCreate,
  onRename,
  onDelete,
  width,
}) {
  const [expanded, setExpanded] = useState(() => new Set());
  const [pendingNew, setPendingNew] = useState(null); // { parentPath, type: "file"|"folder" }
  const [renamingPath, setRenamingPath] = useState(null);
  const [menu, setMenu] = useState(null); // { x, y, node }

  const tree = buildTree(files);

  const toggleExpanded = (path) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      next.has(path) ? next.delete(path) : next.add(path);
      return next;
    });
  };

  const ensureExpanded = (path) => {
    if (!path) return;
    setExpanded((prev) => new Set(prev).add(path));
  };

  // Close context menu on any outside click
  useEffect(() => {
    if (!menu) return;
    const close = () => setMenu(null);
    window.addEventListener("click", close);
    window.addEventListener("scroll", close, true);
    return () => {
      window.removeEventListener("click", close);
      window.removeEventListener("scroll", close, true);
    };
  }, [menu]);

  const startNew = (parentPath, type) => {
    ensureExpanded(parentPath);
    setPendingNew({ parentPath, type });
    setMenu(null);
  };

  const confirmNew = (rawName) => {
    if (!pendingNew) return;
    const name = rawName || "";
    if (!name) {
      setPendingNew(null);
      return;
    }
    const unique = getUniqueName(files, pendingNew.parentPath, name);
    const path = joinPath(pendingNew.parentPath, unique);
    onCreate(path, pendingNew.type);
    setPendingNew(null);
  };

  const confirmRename = (node, rawName) => {
    setRenamingPath(null);
    const name = rawName || "";
    if (!name || name === node.name) return;
    const parentPath = node.path.includes("/")
      ? node.path.slice(0, node.path.lastIndexOf("/"))
      : "";
    const unique = getUniqueName(files, parentPath, name);
    const newPath = joinPath(parentPath, unique);
    onRename(node.path, newPath);
  };

  return (
    <div className={styles.explorer} style={{ width }}>
      <div className={styles.header}>
        <span className={styles.headerTitle}>Explorer</span>
        <div className={styles.headerActions}>
          <button
            title="New File"
            className={styles.headerBtn}
            onClick={() => startNew("", "file")}
          >
            <FilePlus size={15} />
          </button>
          <button
            title="New Folder"
            className={styles.headerBtn}
            onClick={() => startNew("", "folder")}
          >
            <FolderPlus size={15} />
          </button>
        </div>
      </div>

      <div className={styles.tree}>
        {tree.children.map((node) => (
          <TreeNode
            key={node.path}
            node={node}
            depth={0}
            expanded={expanded}
            toggleExpanded={toggleExpanded}
            activeFile={activeFile}
            onOpenFile={onOpenFile}
            pendingNew={pendingNew}
            renamingPath={renamingPath}
            onStartRename={setRenamingPath}
            onConfirmRename={confirmRename}
            onCancelRename={() => setRenamingPath(null)}
            onConfirmNew={confirmNew}
            onCancelNew={() => setPendingNew(null)}
            onContextMenu={(e, node) =>
              setMenu({ x: e.clientX, y: e.clientY, node })
            }
          />
        ))}
        {pendingNew && pendingNew.parentPath === "" && (
          <NewEntryInput
            depth={0}
            type={pendingNew.type}
            onConfirm={confirmNew}
            onCancel={() => setPendingNew(null)}
          />
        )}
      </div>

      {menu && (
        <div
          className={styles.contextMenu}
          style={{ top: menu.y, left: menu.x }}
          onClick={(e) => e.stopPropagation()}
        >
          {menu.node.type === "folder" && (
            <>
              <button onClick={() => startNew(menu.node.path, "file")}>New File</button>
              <button onClick={() => startNew(menu.node.path, "folder")}>New Folder</button>
              <div className={styles.menuDivider} />
            </>
          )}
          <button
            onClick={() => {
              setRenamingPath(menu.node.path);
              setMenu(null);
            }}
          >
            Rename
          </button>
          <button
            className={styles.menuDanger}
            onClick={() => {
              onDelete(menu.node.path);
              setMenu(null);
            }}
          >
            Delete
          </button>
        </div>
      )}
    </div>
  );
}
