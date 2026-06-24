import { DEFAULT_DOCS } from "../config/defaultDocs.js";
import {
  DEFAULT_FILES,
  DEFAULT_OPEN_TABS,
  DEFAULT_ENTRY_FILE,
} from "../config/defaultFiles.js";

export const CODE_KEY = "webide_code_v3";

export const loadCode = () => {
  try {
    return {
      ...DEFAULT_DOCS,
      ...JSON.parse(sessionStorage.getItem(CODE_KEY) || "{}"),
    };
  } catch {
    return { ...DEFAULT_DOCS };
  }
};

export const saveCode = (d) => {
  try {
    sessionStorage.setItem(CODE_KEY, JSON.stringify(d));
  } catch {}
};

/* ──────────────────────────────────────────────────────────
   New file-tree project storage (files / open tabs / active
   file / entry file). Kept separate from the legacy CODE_KEY
   above so existing single-language sessions aren't disturbed.
   ────────────────────────────────────────────────────────── */
export const PROJECT_KEY = "webide_project_v1";

export const loadProject = () => {
  try {
    const saved = JSON.parse(sessionStorage.getItem(PROJECT_KEY) || "null");
    if (!saved || !saved.files || Object.keys(saved.files).length === 0) {
      return {
        files: { ...DEFAULT_FILES },
        openTabs: [...DEFAULT_OPEN_TABS],
        activeFile: DEFAULT_ENTRY_FILE,
        entryFile: DEFAULT_ENTRY_FILE,
      };
    }
    return {
      files: saved.files,
      openTabs: saved.openTabs?.length ? saved.openTabs : [DEFAULT_ENTRY_FILE],
      activeFile: saved.activeFile || saved.openTabs?.[0] || DEFAULT_ENTRY_FILE,
      entryFile: saved.entryFile || DEFAULT_ENTRY_FILE,
    };
  } catch {
    return {
      files: { ...DEFAULT_FILES },
      openTabs: [...DEFAULT_OPEN_TABS],
      activeFile: DEFAULT_ENTRY_FILE,
      entryFile: DEFAULT_ENTRY_FILE,
    };
  }
};

export const saveProject = (project) => {
  try {
    sessionStorage.setItem(PROJECT_KEY, JSON.stringify(project));
  } catch {}
};