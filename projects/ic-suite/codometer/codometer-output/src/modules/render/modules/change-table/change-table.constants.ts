import { TOO_LONG } from "../../render.constants";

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

/** Joins the changes a type lists: "created, deleted or moved". */
export const CHANGE_LIST_FORMAT = new Intl.ListFormat("en-GB", {
  type: "disjunction",
});

/** Column headers of the table of changes. */
export const CHANGE_TABLE_HEADER = [
  "| Change | Type | What | Where |",
  "| --- | --- | --- | --- |",
];

/** Stands in for names that do not fit. */
export const UNNAMED_CELL = `_Not listed, ${TOO_LONG}_`;
