import { CHECK_NAMES, CHECK_REPORTS } from "@callidescope/interface";

// 🔐 Private Constants

// 🔑 Public Constants

/** What a bare run fails on: every limit check, never a stale report. */
export const DEFAULT_CHECK_NAMES: readonly string[] = CHECK_NAMES.filter(
  (name) => name !== CHECK_REPORTS,
);

/** Report-destination flags, so the mode refusal can name each. */
export const DESTINATION_FLAG_NAMES = ["json", "markdown", "mermaid"] as const;
