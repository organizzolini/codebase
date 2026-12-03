import {
  RUN_TABLE_HEADINGS,
  RUN_TABLE_NUMERIC_COLUMNS,
} from "./list-runs.constants";

import type { RunRow } from "@codebase/affirmancy-core";

/** The runs as aligned text lines: a heading row, then one row per run. */
export function formatRunTable(runs: readonly RunRow[]): string[] {
  const table = [[...RUN_TABLE_HEADINGS], ...runs.map((run) => cellsOf(run))];
  const widths = RUN_TABLE_HEADINGS.map((_heading, column) =>
    Math.max(...table.map((cells) => cells[column]?.length ?? 0)),
  );

  return table.map((cells) =>
    cells
      .map((cell, column) =>
        RUN_TABLE_NUMERIC_COLUMNS.has(column)
          ? cell.padStart(widths[column] ?? 0)
          : cell.padEnd(widths[column] ?? 0),
      )
      .join("  ")
      .trimEnd(),
  );
}

/** A time as `2026-12-02T14:03:11Z`, without milliseconds. */
export function formatStartedAt(startedAt: Date): string {
  return startedAt.toISOString().replace(/\.\d+Z$/u, "Z");
}

/** The cells of one run, in the order of `RUN_TABLE_HEADINGS`. */
function cellsOf(run: RunRow): string[] {
  return [
    run.threadId,
    run.kind,
    `${run.categorySlug}/${run.subjectSlug}`,
    run.status,
    formatStartedAt(run.startedAt),
    String(run.stepCount),
    String(run.totalTokens),
  ];
}
