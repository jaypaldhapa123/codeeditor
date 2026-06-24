import React from "react";
import styles from "./CodeEditor.module.css";

export default function SplitPaneFiles({
  splitRef,
  handleRef,
  editorRef,
  iframeRef,
  previewRef,
  splitPct,
  mobileTab,
  consoleOverride, // ReactNode | null — when set, replaces the iframe (used for non-HTML run output)
}) {
  return (
    <div className={styles.splitPane} ref={splitRef}>
      {/* Editor pane */}
      <div
        className={styles.editorPane}
        data-hidden={mobileTab === "preview" ? "true" : "false"}
        style={{ "--split": `${splitPct}%` }}
      >
        <div ref={editorRef} className={styles.editorInner} />
      </div>

      {/* Drag handle (desktop only) */}
      <div className={styles.dragHandle} ref={handleRef}>
        <span className={styles.dragDots} />
      </div>

      {/* Preview pane */}
      <div
        className={styles.previewPane}
        ref={previewRef}
        data-hidden={mobileTab === "code" ? "true" : "false"}
        style={{ "--split": `${100 - splitPct}%` }}
      >
        <div className={styles.previewLabel}>{consoleOverride ? "console" : "preview"}</div>
        {consoleOverride ? (
          consoleOverride
        ) : (
          <iframe
            ref={iframeRef}
            className={styles.previewFrame}
            title="preview"
            sandbox="allow-scripts"
          />
        )}
      </div>
    </div>
  );
}
