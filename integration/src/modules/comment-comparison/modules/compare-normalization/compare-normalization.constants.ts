// 🔐 Private Constants

// 🔑 Public Constants

/** The target a database project checks its recorded report with. */
export const NORMALIZATION_TARGET = "normalization";

export const NO_AFFECTED_PROJECT_MESSAGE =
  "ℹ️ No database project is affected.";

/** Printed for an empty report when no file is asked for. */
export const NOTHING_CHANGED = "No normalization finding is new or gone.\n";

/** Heads a report made without reading rows. */
export const SCHEMA_ONLY_NOTE =
  "⚠️ Only the schemas were read, no rows: a finding that needs rows to confirm it is at most suspected, or missing.";

/** Warns that a project's findings are missing. */
export const notComparedMessage = (project: string): string =>
  `::warning::The normalization of ${project} was not compared: its check failed, for the reason printed above.`;
