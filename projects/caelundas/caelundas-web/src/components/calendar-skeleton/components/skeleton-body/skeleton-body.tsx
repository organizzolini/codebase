import { COLUMN_COUNTS } from "../../calendar-skeleton.constants";

import { SkeletonBars } from "./components/skeleton-bars/skeleton-bars";
import { SkeletonCards } from "./components/skeleton-cards/skeleton-cards";
import { SkeletonColumns } from "./components/skeleton-columns/skeleton-columns";
import { SkeletonMonth } from "./components/skeleton-month/skeleton-month";
import { SkeletonTable } from "./components/skeleton-table/skeleton-table";
import { SkeletonTimeline } from "./components/skeleton-timeline/skeleton-timeline";

import type { LayoutName } from "../../../layouts/hooks/use-layout-parameters/layout-names.types";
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
      content = <SkeletonMonth />;

      break;
    }
    case "table": {
      content = <SkeletonTable />;

      break;
    }
    case "timeline": {
      content = <SkeletonTimeline />;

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
