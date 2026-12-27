import type { CSSProperties } from "react";

// 🏷️ Types

/** The results' values, grid and indent. */
export interface UseResultFormatResult {
  formatValue: (value: null | number | undefined) => string;
  toCardGrid: (minimumWidth?: string) => {
    className: string;
    style: CSSProperties & Record<"--query-card-width", string>;
  };
  toIndent: (depth: number) => string;
}
