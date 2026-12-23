import type { QueryInputShape } from "../query-bar/query-bar.types";

// 🌎 Public Functions

/** A value as text, rounded to four decimals, or a dash when unknown. */
export function formatValue(value: null | number | undefined): string {
  return value === null || value === undefined
    ? "—"
    : String(Number(value.toFixed(4)));
}

/** Dims what awaits the next page. */
export function toBusyClassName(isBusy: boolean, className = ""): string {
  return isBusy ? `${className} opacity-50`.trim() : className;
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
