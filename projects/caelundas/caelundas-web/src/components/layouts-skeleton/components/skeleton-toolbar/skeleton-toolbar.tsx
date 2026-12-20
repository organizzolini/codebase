import { Skeleton } from "@codebase/presentation";

import { useListKeys } from "../../hooks/use-list-keys/use-list-keys";

import { TOOLBAR_FACETS, TOOLBAR_HEIGHTS } from "./skeleton-toolbar.constants";

import type { LayoutName } from "../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The layout whose toolbar the stand-in has the height of.
 */
export interface SkeletonToolbarProperties {
  className?: string;
  layout: LayoutName;
}

// 🧩 Component

/**
 * Draws the toolbar's facets, wrapped into the rows it holds: six on a phone, three or four on a tablet or wider by layout.
 */
export function SkeletonToolbar(
  properties: Readonly<SkeletonToolbarProperties>,
): ReactNode {
  const { layout } = properties;
  const {
    className = `flex h-56 shrink-0 flex-wrap content-start gap-2 overflow-hidden p-2 ${TOOLBAR_HEIGHTS[layout]}`,
  } = properties;

  // 🪝 Hooks
  const { keys } = useListKeys("facet", TOOLBAR_FACETS.length);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="skeleton-toolbar"
    >
      {TOOLBAR_FACETS.map((width, index) => (
        <Skeleton
          key={keys[index]}
          className={`h-7 shrink-0 ${width}`}
        />
      ))}
    </div>
  );
}
