// 🔐 Private Constants

// 🔑 Public Constants

/** The target a database project compares both sides of a branch with. */
export const NORMALIZATION_TARGET = "normalization-compare";

export const NO_AFFECTED_PROJECT_MESSAGE =
  "ℹ️ No database project is affected.";

/** Printed for an empty report when no file is asked for. */
export const NOTHING_CHANGED = "No repeated fact is new or gone.\n";

/** Says in the report that a project's facts are missing from it. */
export const notComparedNote = (project: string): string =>
  `⚠️ The repeated facts of ${project} could not be compared. The log of this check says why.`;

/** Warns in the log that a project's facts are missing. */
export const notComparedMessage = (project: string): string =>
  `::warning::The repeated facts of ${project} could not be compared, for the reason printed above.`;
