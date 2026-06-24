import React from "react";
import { Play, CircleDot, Sun, Moon, PanelLeft } from "lucide-react";
import styles from "./CodeEditor.module.css";

export default function ToolbarFiles({
  theme,
  toggleTheme,
  pxSize,
  pendingChanges,
  splitPct,
  setSplitPct,
  onRun,
  sidebarOpen,
  toggleSidebar,
}) {
  return (
    <div className={styles.toolbar}>
      <div className={styles.toolbarLeft}>
        <button
          className={styles.iconBtn}
          title={sidebarOpen ? "Hide Explorer" : "Show Explorer"}
          onClick={toggleSidebar}
        >
          <PanelLeft size={17} style={{ color: "var(--color-icon)" }} />
        </button>
      </div>

      <div className={styles.toolbarRight}>
        <div onClick={toggleTheme} style={{ cursor: "pointer" }}>
          {theme === "dark" ? (
            <Sun style={{ color: "var(--color-icon)" }} />
          ) : (
            <Moon style={{ color: "var(--color-icon" }} />
          )}
        </div>
        {pxSize.w > 0 && (
          <span className={styles.sizeLabel}>
            {pxSize.w} × {pxSize.h}
          </span>
        )}
        <button
          className={`${styles.runBtn} ${pendingChanges ? styles.runBtnPending : ""}`}
          onClick={() => {
            onRun();
            const MAX = 90;
            if (splitPct > MAX) {
              setSplitPct(50);
            }
          }}
        >
          {pendingChanges ? (
            <>
              <CircleDot width={17} /> Run
            </>
          ) : (
            <>
              <Play width={17} /> Run
            </>
          )}
        </button>
      </div>
    </div>
  );
}
