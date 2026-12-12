import { LayoutCalendarSkeleton } from "../../../layout-calendar/components/layout-calendar-skeleton/layout-calendar-skeleton";
import { LayoutDatabaseTableSkeleton } from "../../../layout-database-table/components/layout-database-table-skeleton/layout-database-table-skeleton";
import { LayoutTimelineSkeleton } from "../../../layout-timeline/components/layout-timeline-skeleton/layout-timeline-skeleton";

import { SkeletonColumns } from "./components/skeleton-columns/skeleton-columns";
import { COLUMN_COUNTS } from "./layouts-skeleton.constants";
import { SkeletonBars } from "./skeleton-bars";
import { SkeletonCards } from "./skeleton-cards";

import type { LayoutName } from "../../../../../hooks/layout/use-layout-parameters/layout-names.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The layout whose body the skeleton stands in for.
 */
export interface SkeletonBodyProperties {
  className?: string;
  layout: LayoutName;
}

// 🧩 Component

/**
 * Draws the body of the skeleton for one layout.
 */
export function SkeletonBody(
  properties: Readonly<SkeletonBodyProperties>,
): ReactNode {
  const { className, layout } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  let content: ReactNode;

  switch (layout) {
    case "charts": {
      content = (
        <div className="min-h-0 flex-1 overflow-hidden">
          <SkeletonBars />
        </div>
      );

      break;
    }
    case "month": {
      content = <LayoutCalendarSkeleton />;

      break;
    }
    case "table": {
      content = <LayoutDatabaseTableSkeleton />;

      break;
    }
    case "timeline": {
      content = <LayoutTimelineSkeleton />;

      break;
    }
    case "totals": {
      content = (
        <div className="min-h-0 flex-1 overflow-hidden">
          <SkeletonCards />
        </div>
      );

      break;
    }
    case "day":
    case "week": {
      content = <SkeletonColumns count={COLUMN_COUNTS[layout]} />;
    }
  }

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="skeleton-body"
      style={{ display: "contents" }}
    >
      {content}
    </div>
  );
}
