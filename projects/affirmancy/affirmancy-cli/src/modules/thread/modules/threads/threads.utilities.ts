import { THREAD_TABLE_COLUMNS } from "./threads.constants";

import type { ThreadRow } from "@codebase/affirmancy-core";

/** The threads as aligned text lines: a heading row, then one row per thread. */
export function formatThreadTable(threads: readonly ThreadRow[]): string[] {
  const columns = THREAD_TABLE_COLUMNS.map((column) => ({
    ...column,
    width: Math.max(
      column.heading.length,
      ...threads.map((thread) => column.cell(thread).length),
    ),
  }));
  const formatRow = (
    cellOf: (column: (typeof columns)[number]) => string,
  ): string =>
    columns
      .map((column) =>
        column.numeric
          ? cellOf(column).padStart(column.width)
          : cellOf(column).padEnd(column.width),
      )
      .join("  ")
      .trimEnd();

  return [
    formatRow(({ heading }) => heading),
    ...threads.map((thread) => formatRow((column) => column.cell(thread))),
  ];
}
