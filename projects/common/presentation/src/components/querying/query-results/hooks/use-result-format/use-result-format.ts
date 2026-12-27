import type { UseResultFormatResult } from "./use-result-format.types";
import type { CSSProperties } from "react";

// 🧩 Hook

/**
 * Words and lays out what the results draw.
 */
export function useResultFormat(): UseResultFormatResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { formatValue, toCardGrid, toIndent };
}

// 🔏 Private Functions

/** A value as text, rounded to four decimals, or a dash when unknown. */
function formatValue(value: null | number | undefined): string {
  return value === null || value === undefined
    ? "—"
    : String(Number(value.toFixed(4)));
}

/** The grid cards are laid out in, each at least as wide as the CSS length. */
function toCardGrid(minimumWidth = "12rem"): {
  className: string;
  style: CSSProperties & Record<"--query-card-width", string>;
} {
  return {
    className:
      "grid grid-cols-[repeat(auto-fill,minmax(min(var(--query-card-width),100%),1fr))] gap-2",
    style: { "--query-card-width": minimumWidth },
  };
}

/** The indent of a table row's first cell at a depth. */
function toIndent(depth: number): string {
  return `${0.5 + depth * 1.5}rem`;
}
