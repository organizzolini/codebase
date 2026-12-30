import { isMetricLayout } from "../../../query-bar/hooks/use-layout-parameters/layout-names.utilities";
import { COLUMN_COUNTS } from "../../layouts-skeleton.constants";
import { LayoutCalendarSkeleton } from "../layout-calendar-skeleton/layout-calendar-skeleton";
import { LayoutDatabaseTableSkeleton } from "../layout-database-table-skeleton/layout-database-table-skeleton";
import { LayoutSkeleton } from "../layout-skeleton/layout-skeleton";
import { LayoutTimelineSkeleton } from "../layout-timeline-skeleton/layout-timeline-skeleton";
import { SkeletonColumns } from "../skeleton-columns/skeleton-columns";

import { LayoutCalendarYearSkeleton } from "./components/layout-calendar-year-skeleton/layout-calendar-year-skeleton";
import { LayoutDatabaseListSkeleton } from "./components/layout-database-list-skeleton/layout-database-list-skeleton";

import type {
  LayoutName,
  TimelineScale,
} from "../../../query-bar/hooks/use-layout-parameters/layout-names.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The layout whose body the skeleton stands in for.
 */
export interface SkeletonBodyProperties {
  className?: string;
  layout: LayoutName;
  /**
   * The scale of a timeline; a month when absent.
   */
  scale?: TimelineScale | undefined;
}

// 🧩 Component

/**
 * Draws the body of the skeleton for one layout.
 */
export function SkeletonBody(
  properties: Readonly<SkeletonBodyProperties>,
): ReactNode {
  const { className, layout, scale } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  let content: ReactNode;

  if (layout === "calendar-day" || layout === "calendar-week") {
    content = <SkeletonColumns count={COLUMN_COUNTS[layout]} />;
  } else if (layout === "list" || isMetricLayout(layout)) {
    content = (
      <div className="min-h-0 flex-1 overflow-hidden">
        {layout === "list" ? (
          <LayoutDatabaseListSkeleton />
        ) : (
          <LayoutSkeleton layout={layout} />
        )}
      </div>
    );
  } else {
    const simpleBodies: Partial<Record<LayoutName, () => ReactNode>> = {
      "calendar-month": () => <LayoutCalendarSkeleton />,
      "calendar-year": () => <LayoutCalendarYearSkeleton />,
      table: () => <LayoutDatabaseTableSkeleton />,
      timeline: () => <LayoutTimelineSkeleton scale={scale} />,
    };

    content = simpleBodies[layout]?.() ?? null;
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
