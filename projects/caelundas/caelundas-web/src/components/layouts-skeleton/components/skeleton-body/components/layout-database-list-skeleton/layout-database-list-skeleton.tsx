import { Skeleton } from "@codebase/presentation";

import { useListKeys } from "../../../../hooks/use-list-keys/use-list-keys";
import { REDUCED_MOTION } from "../../../layout-skeleton/layout-skeleton.constants";

import type { ReactNode } from "react";

// 🔖 Type

/**
 * The classes that lay out the stand-in.
 */
export interface LayoutDatabaseListSkeletonProperties {
  className?: string;
}

// 🧩 Component

/**
 * Draws a column of closed group cards.
 */
export function LayoutDatabaseListSkeleton(
  properties: Readonly<LayoutDatabaseListSkeletonProperties>,
): ReactNode {
  const {
    className = `flex min-h-0 flex-1 flex-col gap-2 overflow-hidden border-t p-2 ${REDUCED_MOTION}`,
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
      data-testid="layout-database-list-skeleton"
    >
      {keys.map((key) => (
        <Skeleton
          key={key}
          className="h-12 w-full shrink-0 rounded-xl"
        />
      ))}
    </div>
  );
}
