import { ResultCards, Skeleton } from "@codebase/presentation";

import { useListKeys } from "../../../../hooks/use-list-keys/use-list-keys";
import { REDUCED_MOTION } from "../../../layout-skeleton/layout-skeleton.constants";

import type { ResultCardsLayout } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The layout it stands in for, and its classes.
 */
export interface LayoutDatabaseCardsSkeletonProperties {
  className?: string;
  layout: ResultCardsLayout;
}

// 🧩 Component

/**
 * Draws closed group cards, in a column or a grid.
 */
export function LayoutDatabaseCardsSkeleton(
  properties: Readonly<LayoutDatabaseCardsSkeletonProperties>,
): ReactNode {
  const {
    className = `flex min-h-0 flex-1 flex-col gap-2 overflow-hidden border-t p-2 ${REDUCED_MOTION}`,
    layout,
  } = properties;

  // 🪝 Hooks
  const { keys } = useListKeys("card", 12);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="layout-database-cards-skeleton"
    >
      <ResultCards
        cards={keys.map((key) => ({
          key,
          node: <Skeleton className="h-12 w-full rounded-xl" />,
        }))}
        holds="headings"
        layout={layout}
        minimumWidth="18rem"
        isHidden
      />
    </div>
  );
}
