import {
  HtmlIcon,
  CssIcon,
  JsIcon,
  JsxIcon,
  TsIcon,
  PythonIcon,
  JavaIcon,
  CppIcon,
  CIcon,
  JsonIcon,
  MarkdownIcon,
  GenericFileIcon,
} from "../components/fileIcons/index.jsx";

/* ──────────────────────────────────────────────────────────
   Boilerplate helpers
   For compiled languages, "Hello World" content is seeded
   automatically when a new file is created with that extension.
   Java needs the class name to match the filename, so its
   template is a function, not a static string.
   ────────────────────────────────────────────────────────── */
const javaTemplate = (filename) => {
  const className = filename.replace(/\.java$/i, "") || "Main";
  return `public class ${className} {
    public static void main(String[] args) {
        System.out.println("Hello, World!");
    }
}
`;
};

const CPP_TEMPLATE = `#include <iostream>
using namespace std;

int main() {
    cout << "Hello, World!" << endl;
    return 0;
}
`;

const C_TEMPLATE = `#include <stdio.h>

int main() {
    printf("Hello, World!\\n");
    return 0;
}
`;

const PYTHON_TEMPLATE = `print("Hello, World!")\n`;

/* ──────────────────────────────────────────────────────────
   Extension -> { icon, language, defaultContent }
   defaultContent can be a string OR a function(filename) for
   languages where the boilerplate depends on the filename
   (e.g. Java's public class name).
   ────────────────────────────────────────────────────────── */
export const FILE_TYPES = {
  html: { icon: HtmlIcon, language: "html", defaultContent: "" }, // seeded from DEFAULT_DOCS instead
  css: { icon: CssIcon, language: "css", defaultContent: "" },
  js: { icon: JsIcon, language: "javascript", defaultContent: "" },
  jsx: { icon: JsxIcon, language: "jsx", defaultContent: "" },
  ts: { icon: TsIcon, language: "typescript", defaultContent: "" },
  tsx: { icon: JsxIcon, language: "tsx", defaultContent: "" },
  py: { icon: PythonIcon, language: "python", defaultContent: PYTHON_TEMPLATE },
  java: { icon: JavaIcon, language: "java", defaultContent: javaTemplate },
  cpp: { icon: CppIcon, language: "cpp", defaultContent: CPP_TEMPLATE },
  cc: { icon: CppIcon, language: "cpp", defaultContent: CPP_TEMPLATE },
  c: { icon: CIcon, language: "c", defaultContent: C_TEMPLATE },
  h: { icon: CIcon, language: "c", defaultContent: "" },
  hpp: { icon: CppIcon, language: "cpp", defaultContent: "" },
  json: { icon: JsonIcon, language: "json", defaultContent: "" },
  md: { icon: MarkdownIcon, language: "markdown", defaultContent: "" },
};

/* Exact-filename overrides, checked before extension lookup */
export const FILENAME_TYPES = {
  // e.g. "dockerfile": { icon: DockerIcon, language: "dockerfile", defaultContent: "" },
};

export const DEFAULT_FILE_TYPE = {
  icon: GenericFileIcon,
  language: "plaintext",
  defaultContent: "",
};

export const getExtension = (filename = "") => {
  const idx = filename.lastIndexOf(".");
  if (idx === -1 || idx === filename.length - 1) return "";
  return filename.slice(idx + 1).toLowerCase();
};

export const getFileType = (filename = "") => {
  const exact = FILENAME_TYPES[filename.toLowerCase()];
  if (exact) return exact;
  const ext = getExtension(filename);
  return FILE_TYPES[ext] || DEFAULT_FILE_TYPE;
};

/* Resolves a new file's starting content: function templates get
   called with the filename (for things like Java's class name),
   plain strings are returned as-is. */
export const getDefaultContent = (filename) => {
  const { defaultContent } = getFileType(filename);
  if (typeof defaultContent === "function") return defaultContent(filename);
  return defaultContent || "";
};
