import type { CodometerChangeKind } from "@codometer/interface";

// 🔐 Private Constants

// 🔑 Public Constants

/** How each change reads in its column. */
export const CHANGE_CELLS: Record<CodometerChangeKind, string> = {
  created: "🟢 Created",
  deleted: "🔴 Deleted",
  moved: "🔵 Moved",
  updated: "🟡 Updated",
};

/** Column headers of the table of changes. */
export const CHANGE_TABLE_HEADER = [
  "| Change | Type | What | Where |",
  "| --- | --- | --- | --- |",
];
