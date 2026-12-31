import type { CSSProperties } from "react";

// 🏷️ Types

/** Where a row is among the headings, and what it is. */
export interface TableRowOptions {
  /** How many headings it is under. */
  depth: number;
  /** How far each heading over it moves it in, in rem. */
  indentStep?: number;
  /** Whether it is a heading kept over its rows in a pinned table. */
  isPinned?: boolean;
}

/** What a table's row is given for its place. */
export interface TableRowPlace {
  className: string;
  "data-depth": number | undefined;
  style: CSSProperties & Record<"--query-indent", string>;
}

/** What table row gives. */
export interface UseTableRowResult {
  /** The properties of a row, its indent in `--query-indent`. */
  placeRow: (options: Readonly<TableRowOptions>) => TableRowPlace;
}
