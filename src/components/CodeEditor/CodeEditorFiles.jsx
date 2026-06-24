import React, { useRef, useCallback, useState, useEffect } from "react";

// ── Config ──────────────────────────────────────────
import styles from "./components/CodeEditor.module.css";
import { getFileType, getDefaultContent } from "./config/fileTypes.js";

// ── Utils ────────────────────────────────────────────
import { loadProject, saveProject } from "./utils/storage";
import { buildPreviewFromFiles } from "./utils/buildPreview";
import { buildRunPayload, runOnServer } from "./utils/runCode";
import {
  deletePath,
  renamePath,
} from "./utils/fileSystem.js";

// ── Hooks ────────────────────────────────────────────
import { useThemeFiles } from "./hooks/useThemeFiles";
import { useCodeMirrorFiles } from "./hooks/useCodeMirrorFiles";
import { usePreviewSize } from "./hooks/usePreviewSize";
import { useDragResize } from "./hooks/useDragResize";
import {
  useSidebarResize,
  SIDEBAR_DEFAULT_W,
} from "./hooks/useSidebarResize";

// ── Components ───────────────────────────────────────
import ToolbarFiles from "./components/ToolbarFiles";
import MobileTabBar from "./components/MobileTabBar";
import SplitPaneFiles from "./components/SplitPaneFiles";
import FileExplorer from "./components/FileExplorer/FileExplorer";
import SidebarDragHandle from "./components/FileExplorer/SidebarDragHandle";
import TabBar from "./components/TabBar/TabBar";

// ── Component ─────────────────────────────────────────
export default function CodeEditorFiles() {
  const editorRef = useRef(null);
  const viewRef = useRef(null);
  const iframeRef = useRef(null);
  const splitRef = useRef(null);
  const handleRef = useRef(null);
  const sidebarHandleRef = useRef(null);
  const previewRef = useRef(null);
  const activeFileRef = useRef(null);

  const initialProject = useRef(loadProject()).current;
  const filesRef = useRef(initialProject.files);

  const [, forceRerender] = useState(0); // bump after filesRef mutations that need a tree re-render
  const [openTabs, setOpenTabs] = useState(initialProject.openTabs);
  const [activeFile, setActiveFile] = useState(initialProject.activeFile);
  const [entryFile, setEntryFile] = useState(initialProject.entryFile);
  const [dirtyFiles, setDirtyFiles] = useState(() => new Set());

  const [splitPct, setSplitPct] = useState(() => {
    const saved = parseFloat(sessionStorage.getItem("splitPct") || "50");
    const MIN = 15;
    const MAX = 85;
    if (saved < MIN) return MIN;
    if (saved > MAX) return MAX;
    return saved;
  });
  const [sidebarWidth, setSidebarWidth] = useState(() => {
    const saved = parseFloat(sessionStorage.getItem("sidebarWidth") || "");
    return Number.isFinite(saved) ? saved : SIDEBAR_DEFAULT_W;
  });
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [pxSize, setPxSize] = useState({ w: 0, h: 0 });
  const [mobileTab, setMobileTab] = useState("code");
  const [pendingChanges, setPendingChanges] = useState(false);

  // console output for non-HTML run results { stdout, stderr } | null
  const [consoleOutput, setConsoleOutput] = useState(null);
  const [running, setRunning] = useState(false);

  // ── Persistence ──
  const persist = useCallback(() => {
    saveProject({
      files: filesRef.current,
      openTabs,
      activeFile: activeFileRef.current,
      entryFile,
    });
  }, [openTabs, entryFile]);

  useEffect(() => {
    persist();
  }, [openTabs, entryFile, persist]);

  const setDirty = useCallback((path) => {
    setDirtyFiles((prev) => {
      if (prev.has(path)) return prev;
      const next = new Set(prev);
      next.add(path);
      return next;
    });
    setPendingChanges(true);
  }, []);

  // ── Hooks ──
  const { theme, toggleTheme } = useThemeFiles(viewRef, activeFileRef);
  useCodeMirrorFiles(
    editorRef,
    viewRef,
    filesRef,
    activeFileRef,
    activeFile,
    theme,
    setDirty,
    persist
  );
  usePreviewSize(previewRef, setPxSize);
  useDragResize(splitRef, handleRef, iframeRef, setSplitPct);
  useSidebarResize(sidebarHandleRef, setSidebarWidth, iframeRef);

  // ── File explorer actions ──
  const openFile = useCallback((path) => {
    setOpenTabs((prev) => (prev.includes(path) ? prev : [...prev, path]));
    setActiveFile(path);
    setMobileTab("code");
  }, []);

  const closeTab = useCallback(
    (path) => {
      setOpenTabs((prev) => {
        const idx = prev.indexOf(path);
        const next = prev.filter((p) => p !== path);
        if (path === activeFile) {
          const fallback = next[idx] || next[idx - 1] || next[0] || null;
          setActiveFile(fallback);
        }
        return next;
      });
      setDirtyFiles((prev) => {
        if (!prev.has(path)) return prev;
        const next = new Set(prev);
        next.delete(path);
        return next;
      });
    },
    [activeFile]
  );

  const reorderTabs = useCallback((fromIndex, toIndex) => {
    setOpenTabs((prev) => {
      const next = [...prev];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      return next;
    });
  }, []);

  const createEntry = useCallback(
    (path, type) => {
      filesRef.current = {
        ...filesRef.current,
        [path]: type === "folder" ? { type: "folder" } : { type: "file", content: getDefaultContent(path) },
      };
      persist();
      forceRerender((n) => n + 1);
      if (type === "file") openFile(path);
    },
    [openFile, persist]
  );

  const renameEntry = useCallback(
    (oldPath, newPath) => {
      filesRef.current = renamePath(filesRef.current, oldPath, newPath);
      setOpenTabs((prev) =>
        prev.map((p) => (p === oldPath ? newPath : p.startsWith(oldPath + "/") ? newPath + p.slice(oldPath.length) : p))
      );
      if (activeFile === oldPath || activeFile?.startsWith(oldPath + "/")) {
        setActiveFile((cur) => (cur === oldPath ? newPath : newPath + cur.slice(oldPath.length)));
      }
      if (entryFile === oldPath) setEntryFile(newPath);
      persist();
      forceRerender((n) => n + 1);
    },
    [activeFile, entryFile, persist]
  );

  const deleteEntry = useCallback(
    (path) => {
      filesRef.current = deletePath(filesRef.current, path);
      setOpenTabs((prev) => prev.filter((p) => p !== path && !p.startsWith(path + "/")));
      if (activeFile === path || activeFile?.startsWith(path + "/")) {
        setActiveFile(null);
        activeFileRef.current = null;
      }
      persist();
      forceRerender((n) => n + 1);
    },
    [activeFile, persist]
  );

  // ── Run ──
  const runPreview = useCallback(async () => {
    const target = entryFile && filesRef.current[entryFile] ? entryFile : activeFile;
    if (!target) return;

    const { language } = getFileType(target);

    if (language === "html") {
      setConsoleOutput(null);
      if (iframeRef.current) {
        iframeRef.current.srcdoc = buildPreviewFromFiles(filesRef.current, target);
      }
    } else {
      setRunning(true);
      const payload = buildRunPayload(filesRef.current, target);
      const result = await runOnServer(payload);
      setConsoleOutput(result);
      setRunning(false);
    }

    setPendingChanges(false);
    setDirtyFiles(new Set());
  }, [entryFile, activeFile]);

  // Auto-run preview on first load
  useEffect(() => {
    const id = setTimeout(() => {
      runPreview();
    }, 0);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleSidebar = useCallback(() => setSidebarOpen((v) => !v), []);

  const runningOnHtml = (() => {
    const target = entryFile && filesRef.current[entryFile] ? entryFile : activeFile;
    return target ? getFileType(target).language === "html" : true;
  })();

  return (
    <div className={styles.root}>
      <ToolbarFiles
        theme={theme}
        toggleTheme={toggleTheme}
        pxSize={pxSize}
        pendingChanges={pendingChanges}
        splitPct={splitPct}
        setSplitPct={setSplitPct}
        sidebarOpen={sidebarOpen}
        toggleSidebar={toggleSidebar}
        onRun={() => {
          runPreview();
          setMobileTab("preview");
        }}
      />

      <MobileTabBar mobileTab={mobileTab} setMobileTab={setMobileTab} />

      <div className={styles.body}>
        {sidebarOpen && (
          <>
            <FileExplorer
              files={filesRef.current}
              activeFile={activeFile}
              onOpenFile={openFile}
              onCreate={createEntry}
              onRename={renameEntry}
              onDelete={deleteEntry}
              width={sidebarWidth}
            />
            <SidebarDragHandle handleRef={sidebarHandleRef} />
          </>
        )}

        <div className={styles.mainColumn}>
          <TabBar
            openTabs={openTabs}
            activeFile={activeFile}
            dirtyFiles={dirtyFiles}
            onSelectTab={(path) => {
              setActiveFile(path);
              setMobileTab("code");
            }}
            onCloseTab={closeTab}
            onReorderTabs={reorderTabs}
          />

          <SplitPaneFiles
            splitRef={splitRef}
            handleRef={handleRef}
            editorRef={editorRef}
            iframeRef={iframeRef}
            previewRef={previewRef}
            splitPct={splitPct}
            mobileTab={mobileTab}
            // when the entry file isn't HTML, the preview pane
            // shows console output instead of the iframe
            consoleOverride={
              !runningOnHtml ? (
                <div className={styles.consolePane}>
                  {running && "Running…"}
                  {!running && consoleOutput && (
                    <>
                      {consoleOutput.stdout}
                      {consoleOutput.stderr && (
                        <div className={styles.consoleStderr}>{consoleOutput.stderr}</div>
                      )}
                      <div className={styles.consoleHint}>
                        This used a stub — wire your execution backend in utils/runCode.js
                      </div>
                    </>
                  )}
                  {!running && !consoleOutput && "Click Run to execute this file."}
                </div>
              ) : null
            }
          />
        </div>
      </div>
    </div>
  );
}
