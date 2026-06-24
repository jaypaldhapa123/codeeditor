import { useEffect } from "react";

export const SIDEBAR_DEFAULT_W = 220;
export const SIDEBAR_MIN_W = 150;
export const SIDEBAR_MAX_W = 480;
export const SIDEBAR_SNAP_THRESHOLD = 12; // px — how close to default before it snaps

/* ──────────────────────────────────────────────────────────
   Drag-resize for the File Explorer sidebar, mirroring the
   existing useDragResize.js pattern used for the editor/
   preview split. Resizes in pixels (not %) since a sidebar's
   width is naturally an absolute size, like in VS Code.

   Snap-to-default: while dragging, if the width comes within
   SIDEBAR_SNAP_THRESHOLD px of SIDEBAR_DEFAULT_W, it snaps
   exactly to the default — so it's easy to land back on the
   "normal" size instead of being stuck a few px off.
   ────────────────────────────────────────────────────────── */
export const useSidebarResize = (handleRef, setSidebarWidth, iframeRef) => {
  useEffect(() => {
    const handle = handleRef.current;
    if (!handle) return;
    let active = false;
    let startX = 0;
    let startW = SIDEBAR_DEFAULT_W;

    const down = (e) => {
      e.preventDefault();
      active = true;
      startX = e.clientX;
      setSidebarWidth((w) => {
        startW = w;
        return w;
      });
      document.body.style.cursor = "col-resize";
      document.body.style.userSelect = "none";
      if (iframeRef?.current) iframeRef.current.style.pointerEvents = "none";
    };

    const move = (e) => {
      if (!active) return;
      let next = startW + (e.clientX - startX);
      next = Math.min(SIDEBAR_MAX_W, Math.max(SIDEBAR_MIN_W, next));

      if (Math.abs(next - SIDEBAR_DEFAULT_W) <= SIDEBAR_SNAP_THRESHOLD) {
        next = SIDEBAR_DEFAULT_W;
      }

      setSidebarWidth(next);
      sessionStorage.setItem("sidebarWidth", String(next));
    };

    const up = () => {
      if (!active) return;
      active = false;
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
      if (iframeRef?.current) iframeRef.current.style.pointerEvents = "";
    };

    handle.addEventListener("mousedown", down);
    window.addEventListener("mousemove", move);
    window.addEventListener("mouseup", up);
    return () => {
      handle.removeEventListener("mousedown", down);
      window.removeEventListener("mousemove", move);
      window.removeEventListener("mouseup", up);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
};
