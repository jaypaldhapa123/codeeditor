import { getFileType } from "../config/fileTypes.js";

/* ──────────────────────────────────────────────────────────
   Builds the payload sent to a code-execution backend for
   non-HTML entry files (Python, Java, C++, etc). This is the
   standard shape most "Piston/Judge0-style" execution APIs
   expect: a language, an entry file, and a flat list of files
   (so multi-file compiled projects — e.g. a C++ file + header
   — can be sent together once link-resolution for those
   languages is added later).
   ────────────────────────────────────────────────────────── */
export const buildRunPayload = (files, entryFile) => {
  const entry = files[entryFile];
  if (!entry || entry.type !== "file") return null;

  const { language } = getFileType(entryFile);

  return {
    entryFile,
    language,
    files: [
      {
        name: entryFile,
        content: entry.content || "",
      },
      // TODO: once multi-file linking is added for compiled
      // languages (e.g. C++ #include of a local header, or a
      // Java project with multiple classes), resolved files
      // get appended here too, same shape as the entry file.
    ],
  };
};

/* ──────────────────────────────────────────────────────────
   Stub for the actual backend call. Swap the body of this
   function for a real fetch() once the execution API is
   ready — nothing else in the app needs to change.
   ────────────────────────────────────────────────────────── */
export const runOnServer = async (payload) => {
  console.log("Run payload (would be sent to backend):", payload);

  // TODO: replace with something like:
  // const res = await fetch("https://your-execution-api.com/run", {
  //   method: "POST",
  //   headers: { "Content-Type": "application/json" },
  //   body: JSON.stringify(payload),
  // });
  // return res.json(); // { stdout, stderr, exitCode, ... }

  return {
    stdout: `[stub] would run ${payload.entryFile} (${payload.language}) on the server.\nSee console for the full payload.`,
    stderr: "",
  };
};
