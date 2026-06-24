import { useState, useEffect } from "react";
import {
  themeCompartment,
  customThemeCompartment,
  getCustomTheme,
  oneDark,
  nextTomorrow,
} from "../config/theme";
import { getFileType } from "../config/fileTypes.js";

/* ──────────────────────────────────────────────────────────
   Same behavior as useTheme.js, but `activeFileRef` holds a
   file PATH (e.g. "src/script.js") rather than a language
   string directly — so the language is derived via
   getFileType() before being handed to nextTomorrow().
   ────────────────────────────────────────────────────────── */
export const useThemeFiles = (viewRef, activeFileRef) => {
  const [theme, setTheme] = useState(() => localStorage.getItem("theme") || "light");

  useEffect(() => {
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  useEffect(() => {
    if (!viewRef.current) return;

    const path = activeFileRef.current;
    const { language } = path ? getFileType(path) : { language: "html" };

    viewRef.current.dispatch({
      effects: [
        themeCompartment.reconfigure(theme === "dark" ? oneDark : nextTomorrow(language)),
        customThemeCompartment.reconfigure(getCustomTheme(theme)),
      ],
    });

    document.body.setAttribute("data-theme", theme);
  }, [theme]);

  return { theme, toggleTheme };
};
