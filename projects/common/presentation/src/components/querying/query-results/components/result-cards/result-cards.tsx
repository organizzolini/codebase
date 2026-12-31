import { useResultFormat } from "../../hooks/use-result-format/use-result-format";

import { useMasonry } from "./hooks/use-masonry/use-masonry";

import type { ResultCard, ResultCardsLayout } from "./result-cards.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Properties for the ResultCards component.
 */
export interface ResultCardsProperties {
  cards: readonly ResultCard[];
  /** What follows the cards, such as their pager. */
  children?: ReactNode;
  className?: string | undefined;
  /** Whether the cards are headings, which hold cards of their own. */
  holds: "headings" | "rows";
  /** Hides stand-ins for cards from assistive technology. */
  isHidden?: boolean | undefined;
  layout: ResultCardsLayout;
  /** The narrowest a card may be, as a CSS length; 12rem unnamed. */
  minimumWidth?: string | undefined;
}

// 🧩 Component

/**
 * Renders the cards of one facet, in rows as a list or packed into columns as a grid.
 */
export function ResultCards(
  properties: Readonly<ResultCardsProperties>,
): ReactNode {
  const {
    cards,
    children,
    className = "flex flex-col gap-2",
    holds,
    isHidden,
    layout,
    minimumWidth,
  } = properties;

  // 🪝 Hooks
  const { toCardsLayout } = useResultFormat();
  const { attach } = useMasonry(layout === "grid");

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="result-cards"
    >
      {cards.length > 0 && (
        <ul
          ref={attach}
          aria-hidden={isHidden}
          {...toCardsLayout({ holds, layout, minimumWidth })}
        >
          {cards.map(({ key, node }) => (
            <li key={key}>{node}</li>
          ))}
        </ul>
      )}
      {children}
    </div>
  );
}
