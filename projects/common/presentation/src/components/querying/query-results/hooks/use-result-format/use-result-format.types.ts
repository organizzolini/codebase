import type { CSSProperties } from "react";

// 🏷️ Types

/** The results' values, grid and indent. */
export interface UseResultFormatResult {
  /** Words what is worked out over many records, its digits grouped. */
  formatMeasure: (value: null | number | undefined) => string;
  /** Words an attribute's value, such as a year, its digits not grouped. */
  formatValue: (value: null | number | undefined) => string;
  toCardGrid: (minimumWidth?: string) => {
    className: string;
    style: CSSProperties & Record<"--query-card-width", string>;
  };
  toIndent: (depth: number) => string;
}
