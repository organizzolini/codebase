// 🔐 Private Constants

// 🔑 Public Constants

/** Markdownlint's path in the workspace `node_modules`, so no direct dependency. */
export const MARKDOWN_LINT_BINARY = "node_modules/.bin/markdownlint-cli2";

/** Matches the leading path of one markdownlint-cli2 finding line (`path:line ...`). */
export const FINDING = /^([^\s:]+):\d+/gmu;
