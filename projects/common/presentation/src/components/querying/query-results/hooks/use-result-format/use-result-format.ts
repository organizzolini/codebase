import { MEASURE_FORMAT } from "./use-result-format.constants";

import type {
  CardsLayout,
  CardsLayoutOptions,
  UseResultFormatResult,
} from "./use-result-format.types";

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
  return { formatMeasure, formatValue, toCardsLayout, toIndent };
}

// 🔏 Private Functions

/** A measure as text, its digits grouped, or a dash when unknown. */
function formatMeasure(value: null | number | undefined): string {
  const text = formatValue(value);

  // Formatted from that text, which has no sign on a zero.
  return value === null || value === undefined
    ? text
    : MEASURE_FORMAT.format(Number(text));
}

/** A value as text, rounded to four decimals, or a dash when unknown. */
function formatValue(value: null | number | undefined): string {
  return value === null || value === undefined
    ? "—"
    : String(Number(value.toFixed(4)));
}

/** How a facet's cards are laid out, each at least as wide as the CSS length. */
function toCardsLayout({
  holds,
  layout,
  minimumWidth = "12rem",
}: Readonly<CardsLayoutOptions>): CardsLayout {
  if (layout === "list" && holds === "headings") {
    return { className: "flex flex-col gap-2" };
  }

  return {
    className:
      `grid grid-cols-[repeat(auto-fill,minmax(min(var(--query-card-width),100%),1fr))] gap-2 ${layout === "grid" ? "items-start" : ""}`.trim(),
    style: {
      "--query-card-width":
        // A heading's name, metrics and own cards need more room than some cards.
        holds === "headings" ? `max(18rem, ${minimumWidth})` : minimumWidth,
    },
  };
}

/** The indent of a table row's first cell at a depth. */
function toIndent(depth: number, step = 1.5): string {
  return `${0.5 + depth * step}rem`;
}
