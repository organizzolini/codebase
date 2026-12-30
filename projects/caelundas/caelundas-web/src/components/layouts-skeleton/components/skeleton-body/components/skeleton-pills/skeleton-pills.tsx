import { Skeleton } from "@codebase/presentation";

import { PENDING_GROUP_COUNT } from "../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/hooks/use-group-level-store/calendar-group-tree.constants";
import { useListKeys } from "../../../../hooks/use-list-keys/use-list-keys";
import {
  PENDING_GROUPS_CLASS_NAME,
  SHAPE_CLASS_NAMES,
} from "../../../layout-group-placeholder/layout-group-placeholder.constants";

import type { ReactNode } from "react";

// 🔖 Type

/**
 * The classes that lay out the stand-in.
 */
export interface SkeletonPillsProperties {
  className?: string;
}

// 🧩 Component

/**
 * Draws the pills a loaded calendar shows for unread groups, silent as the skeleton announces itself.
 */
export function SkeletonPills(
  properties: Readonly<SkeletonPillsProperties>,
): ReactNode {
  const { className = PENDING_GROUPS_CLASS_NAME } = properties;

  // 🪝 Hooks
  const { keys } = useListKeys("pill", PENDING_GROUP_COUNT);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      aria-hidden="true"
      className={className}
      data-testid="skeleton-pills"
    >
      {keys.map((key) => (
        <Skeleton
          key={key}
          className={SHAPE_CLASS_NAMES.pill}
        />
      ))}
    </div>
  );
}
