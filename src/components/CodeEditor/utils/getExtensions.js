import {
  EditorView,
  keymap,
  lineNumbers,
  highlightActiveLine,
} from "@codemirror/view";
import { defaultKeymap, history, historyKeymap } from "@codemirror/commands";
import { javascript } from "@codemirror/lang-javascript";
import { html } from "@codemirror/lang-html";
import { css } from "@codemirror/lang-css";
import { autocompletion, closeBrackets } from "@codemirror/autocomplete";
import { bracketMatching } from "@codemirror/language";
import {
  oneDark,
  tomorrow,
  nextTomorrow,
  themeCompartment,
  customThemeCompartment,
  getCustomTheme,
} from "../config/theme.js";

/* ──────────────────────────────────────────────────────────
   Extra language packages for syntax highlighting.
   ----------------------------------------------------------
   These are NOT installed by default — install whichever
   ones you need, then uncomment the matching import + map
   entry below:

     npm install @codemirror/lang-python
     npm install @codemirror/lang-java
     npm install @codemirror/lang-cpp
     npm install @codemirror/lang-json
     npm install @codemirror/lang-markdown

   Until installed, those languages fall back to plain
   highlighting (html() extension) so nothing crashes —
   running the code still works once your backend is wired
   up, this only affects editor syntax coloring.

   jsx/tsx need no new package: @codemirror/lang-javascript
   (already installed) supports both via options.
   ────────────────────────────────────────────────────────── */

// import { python } from "@codemirror/lang-python";
// import { java } from "@codemirror/lang-java";
// import { cpp } from "@codemirror/lang-cpp";
// import { json } from "@codemirror/lang-json";
// import { markdown } from "@codemirror/lang-markdown";

const LANGUAGE_LOADERS = {
  html: () => html(),
  css: () => css(),
  javascript: () => javascript(),
  jsx: () => javascript({ jsx: true }),
  typescript: () => javascript({ typescript: true }),
  tsx: () => javascript({ jsx: true, typescript: true }),

  // Once installed + imported above, swap these lines in:
  python: () => html(), // () => python(),
  java: () => html(), // () => java(),
  cpp: () => html(), // () => cpp(),
  c: () => html(), // () => cpp(),  // C shares the C++ grammar
  json: () => html(), // () => json(),
  markdown: () => html(), // () => markdown(),
};

export const getExtensions = (lang, theme) => [
  lineNumbers(),
  keymap.of([...defaultKeymap, ...historyKeymap]),
  history(),
  (LANGUAGE_LOADERS[lang] || LANGUAGE_LOADERS.html)(),
  // myTheme,
  customThemeCompartment.of(getCustomTheme(theme)),
  themeCompartment.of(theme === "dark" ? oneDark : nextTomorrow(lang)),
  // themeCompartment.of(theme === "dark" ? oneDark : tomorrow),
  // theme === "dark" ? oneDark : tomorrow,
  // tomorrow,
  // oneDark,
  highlightActiveLine(),
  autocompletion(),
  closeBrackets(),
  bracketMatching(),
];
