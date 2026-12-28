import type { WrittenFiles } from "./written-files.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** Assumes both files, so the run itself says what is wrong. */
export const UNREADABLE_FILES: Omit<WrittenFiles, "projectRoot"> = {
  isRestorable: false,
  json: { output: undefined },
  markdown: { output: undefined },
};
