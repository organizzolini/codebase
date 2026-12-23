// 🔐 Private Constants

// 🔑 Public Constants

/** Why a part of the section is missing. */
export const TOO_LONG =
  "because this description would be too long for GitHub.";

/** Heading the rendered section is filed under. */
export const HEADING = "## ⏲️ Codometer";

/** Report's block in a shared document, between HTML comments. */
export const CODOMETER_MARKERS = {
  end: "<!-- codometer-changes:end -->",
  start: "<!-- codometer-changes:start -->",
};

/** Column headers for a project's metrics table. */
export const TABLE_HEADER = [
  "| | Metric | Value | `main` | Change |",
  "|--|--------|-------|--------|--------|",
];

/** Column headers for a metrics table set against the branch's base. */
export const BEFORE_TABLE_HEADER = [
  "| | Metric | Value | Before | Change |",
  "|--|--------|-------|--------|--------|",
];

/** Last line of a section with something to show. */
export const FOOTER = "*Updated automatically when you push new commits.*";
