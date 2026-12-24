import type { QueryInputShape } from "../query-bar/query-bar.types";
import type { CSSProperties } from "react";

// 🌎 Public Functions

/** A value as text, rounded to four decimals, or a dash when unknown. */
export function formatValue(value: null | number | undefined): string {
  return value === null || value === undefined
    ? "—"
    : String(Number(value.toFixed(4)));
}

/** The grid cards are laid out in, each at least as wide as the CSS length. */
export function toCardGrid(minimumWidth = "12rem"): {
  className: string;
  style: CSSProperties & Record<"--query-card-width", string>;
} {
  return {
    className:
      "grid grid-cols-[repeat(auto-fill,minmax(min(var(--query-card-width),100%),1fr))] gap-2",
    style: { "--query-card-width": minimumWidth },
  };
}

/** What was thrown, as an Error. */
export function toError(thrown: unknown): Error {
  return thrown instanceof Error ? thrown : new Error(String(thrown));
}

/** The indent of a table row's first cell at a depth. */
export function toIndent(depth: number): string {
  return `${0.5 + depth * 1.5}rem`;
}

/**
 * What a query asks of an API, apart from its page: a read's answer depends on
 * this, its path and its page.
 */
export function toRequest(input: QueryInputShape): string {
  const { pagination: _pagination, ...request } = input;

  return JSON.stringify(request);
}

// 🔏 Private Functions
