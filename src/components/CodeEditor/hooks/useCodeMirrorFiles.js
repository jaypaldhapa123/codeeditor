import { useEffect } from "react";
import { EditorState } from "@codemirror/state";
import { EditorView } from "@codemirror/view";
import { getExtensions } from "../utils/getExtensions";
import { getFileType } from "../config/fileTypes.js";

/* ──────────────────────────────────────────────────────────
   File-tree-aware variant of useCodeMirror. Same lifecycle
   pattern as the original hook (destroy + recreate the view
   on file switch, persist content on every keystroke and on
   unmount) but keyed by `activeFile` (a path into the virtual
   file tree) instead of a fixed `lang` value, with the
   CodeMirror language mode derived from the file extension.
   ────────────────────────────────────────────────────────── */
export const useCodeMirrorFiles = (
  editorRef,
  viewRef,
  filesRef,
  activeFileRef,
  activeFile,
  theme,
  setDirty,
  persist
) => {
  useEffect(() => {
    // flush + tear down the previous view, saving its content
    // back into the file tree under the path it belonged to
    if (viewRef.current) {
      const prevPath = activeFileRef.current;
      if (prevPath && filesRef.current[prevPath]) {
        filesRef.current[prevPath].content = viewRef.current.state.doc.toString();
      }
      persist();
      viewRef.current.destroy();
      viewRef.current = null;
    }
    activeFileRef.current = activeFile;

    if (!activeFile || !filesRef.current[activeFile]) return undefined;

    const { language } = getFileType(activeFile);
    const doc = filesRef.current[activeFile]?.content ?? "";

    viewRef.current = new EditorView({
      parent: editorRef.current,
      state: EditorState.create({
        doc,
        extensions: [
          ...getExtensions(language, theme),
          EditorView.updateListener.of((u) => {
            if (!u.docChanged) return;
            const path = activeFileRef.current;
            if (path && filesRef.current[path]) {
              filesRef.current[path].content = u.state.doc.toString();
              persist();
              setDirty(path);
            }
          }),
        ],
      }),
    });

    return () => {
      if (viewRef.current) {
        const path = activeFileRef.current;
        if (path && filesRef.current[path]) {
          filesRef.current[path].content = viewRef.current.state.doc.toString();
        }
        persist();
        viewRef.current.destroy();
        viewRef.current = null;
      }
    };
    // theme intentionally omitted: theme swaps are handled live via
    // CodeMirror compartments in useTheme.js, not by recreating the view.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeFile]);
};
