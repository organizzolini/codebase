import { useResultFormat } from "../../hooks/use-result-format/use-result-format";

import { useCardWidths } from "./hooks/use-card-widths/use-card-widths";
import { useMasonry } from "./hooks/use-masonry/use-masonry";

import type { CardWidths } from "./hooks/use-card-widths/use-card-widths.types";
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
  /** Where a grid keeps the widths its cards are given; none for a fixed one. */
  widths?: CardWidths | undefined;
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
    widths,
  } = properties;

  // 🪝 Hooks
  const { toCardsLayout } = useResultFormat();
  const { attach, pack } = useMasonry(layout === "grid");
  const { handle } = useCardWidths({ pack, widths });

  // 🏗 Setup
  const isResizable = layout === "grid" && widths !== undefined;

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
          {cards.map(({ key, node }, index) => (
            <li
              key={key}
              className="relative"
              data-card={key}
              data-width={isResizable ? widths.get(key) : undefined}
            >
              {node}
              {isResizable && (
                <div
                  {...handle}
                  aria-label={`Width of card ${index + 1}`}
                  className="group/handle absolute inset-y-0 left-full flex w-2 cursor-ew-resize touch-none items-center justify-center outline-none select-none [[data-last]>&]:right-0 [[data-last]>&]:left-auto [[data-last]:not([data-width])>&]:pointer-events-none [[data-last]:not([data-width])>&]:not-focus-visible:opacity-0"
                >
                  <span className="h-6 w-0.5 rounded-full bg-border transition-all group-hover/handle:h-full group-hover/handle:bg-primary group-focus-visible/handle:h-full group-focus-visible/handle:bg-primary group-active/handle:h-full group-active/handle:bg-primary" />
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
      {children}
    </div>
  );
}
