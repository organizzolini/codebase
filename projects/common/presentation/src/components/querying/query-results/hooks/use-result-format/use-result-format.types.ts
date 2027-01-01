import type { ResultCardsLayout } from "../../components/result-cards/result-cards.types";
import type { CSSProperties } from "react";

// 🏷️ Types

/** The classes and card width of a facet's list of cards. */
export interface CardsLayout {
  className: string;
  style?: CSSProperties & Record<"--query-card-width", string>;
}

/** What decides how a facet's cards are laid out. */
export interface CardsLayoutOptions {
  /** Whether the cards are headings, which hold cards of their own. */
  holds: "headings" | "rows";
  layout: ResultCardsLayout;
  /** The narrowest a card may be, as a CSS length; 12rem unnamed. */
  minimumWidth?: string | undefined;
}

/** The results' values, cards and indent. */
export interface UseResultFormatResult {
  /** Words what is worked out over many records, its digits grouped. */
  formatMeasure: (value: null | number | undefined) => string;
  /** Words an attribute's value, such as a year, its digits not grouped. */
  formatValue: (value: null | number | undefined) => string;
  toCardsLayout: (options: Readonly<CardsLayoutOptions>) => CardsLayout;
  /** A row's indent, each heading over it adding a step in rem. */
  toIndent: (depth: number, step?: number) => string;
}
