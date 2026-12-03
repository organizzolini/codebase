import {
  THREAD_TABLE_HEADINGS,
  THREAD_TABLE_NUMERIC_COLUMNS,
} from "./threads.constants";

import type { ThreadRow } from "@codebase/affirmancy-core";

/** A time as `2026-12-02T14:03:11Z`, without milliseconds. */
export function formatStartedAt(startedAt: Date): string {
  return startedAt.toISOString().replace(/\.\d+Z$/u, "Z");
}

/** The threads as aligned text lines: a heading row, then one row per thread. */
export function formatThreadTable(threads: readonly ThreadRow[]): string[] {
  const table = [
    [...THREAD_TABLE_HEADINGS],
    ...threads.map((thread) => cellsOf(thread)),
  ];
  const widths = THREAD_TABLE_HEADINGS.map((_heading, column) =>
    Math.max(...table.map((cells) => cells[column]?.length ?? 0)),
  );

  return table.map((cells) =>
    cells
      .map((cell, column) =>
        THREAD_TABLE_NUMERIC_COLUMNS.has(column)
          ? cell.padStart(widths[column] ?? 0)
          : cell.padEnd(widths[column] ?? 0),
      )
      .join("  ")
      .trimEnd(),
  );
}

/** The cells of one thread, in the order of `THREAD_TABLE_HEADINGS`. */
function cellsOf(thread: ThreadRow): string[] {
  return [
    thread.threadId,
    thread.kind,
    `${thread.categorySlug}/${thread.subjectSlug}`,
    thread.status,
    formatStartedAt(thread.startedAt),
    String(thread.stepCount),
    String(thread.totalTokens),
  ];
}
