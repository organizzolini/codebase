import { isMetricLayout } from "../../../query-bar/hooks/use-layout-parameters/layout-names.utilities";
import { LayoutDatabaseTableSkeleton } from "../layout-database-table-skeleton/layout-database-table-skeleton";
import { LayoutSkeleton } from "../layout-skeleton/layout-skeleton";
import { LayoutTimelineSkeleton } from "../layout-timeline-skeleton/layout-timeline-skeleton";

import { LayoutCalendarSkeleton } from "./components/layout-calendar-skeleton/layout-calendar-skeleton";
import { LayoutCalendarYearSkeleton } from "./components/layout-calendar-year-skeleton/layout-calendar-year-skeleton";
import { LayoutDatabaseCardsSkeleton } from "./components/layout-database-cards-skeleton/layout-database-cards-skeleton";
import { SkeletonColumns } from "./components/skeleton-columns/skeleton-columns";

import type { LayoutName } from "../../../query-bar/hooks/use-layout-parameters/layout-names.types";
import type { SkeletonDays } from "../../layouts-skeleton.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The layout whose body it stands in for, and its days.
 */
export interface SkeletonBodyProperties {
  className?: string;
  days: SkeletonDays;
  layout: LayoutName;
}

// 🧩 Component

/**
 * Draws the body of the skeleton for one layout.
 */
export function SkeletonBody(
  properties: Readonly<SkeletonBodyProperties>,
): ReactNode {
  const { className, days, layout } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  let content: ReactNode;

  if (layout === "calendar-day" || layout === "calendar-week") {
    content = (
      <SkeletonColumns
        days={days}
        layout={layout}
      />
    );
  } else if (layout === "grid" || layout === "list" || isMetricLayout(layout)) {
    content = (
      <div className="min-h-0 flex-1 overflow-hidden">
        {isMetricLayout(layout) ? (
          <LayoutSkeleton layout={layout} />
        ) : (
          <LayoutDatabaseCardsSkeleton layout={layout} />
        )}
      </div>
    );
  } else {
    const simpleBodies: Record<typeof layout, () => ReactNode> = {
      "calendar-month": () => <LayoutCalendarSkeleton days={days} />,
      "calendar-year": () => <LayoutCalendarYearSkeleton days={days} />,
      skyfield: () => null,
      table: () => <LayoutDatabaseTableSkeleton />,
      timeline: () => <LayoutTimelineSkeleton days={days} />,
    };

    content = simpleBodies[layout]();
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
