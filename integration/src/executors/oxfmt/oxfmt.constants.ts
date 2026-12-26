// 🔐 Private Constants

// 🔑 Public Constants

/** Default oxfmt ignore file path. */
export const DEFAULT_IGNORE_PATH = "configuration/lint/.oxfmtignore";

/** The flag that has oxfmt do what each run is for. */
export const MODES = {
  fix: "--write",
  judge: "--list-different",
  report: "--check",
} as const;

/** Oxfmt binary path in workspace `node_modules`. */
export const OXFMT_BINARY = "node_modules/.bin/oxfmt";
