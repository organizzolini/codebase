import { useListKeys } from "../../hooks/use-list-keys/use-list-keys";

import { SkeletonChartCard } from "./components/skeleton-chart-card/skeleton-chart-card";
import { SkeletonTotalCard } from "./components/skeleton-total-card/skeleton-total-card";
import {
  CARD_COUNT,
  CHART_COLUMNS,
  GRID_CLASS_NAMES,
  LABELS,
  REDUCED_MOTION,
} from "./layout-skeleton.constants";

import type { MetricLayoutName } from "../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The metric layout it stands in for, and its announcement's id.
 */
export interface LayoutSkeletonProperties {
  className?: string;
  /**
   * The id of the announcement, for a container to name itself by.
   */
  labelId?: string | undefined;
  layout: MetricLayoutName;
}

// 🧩 Component

/**
 * Renders the grid of blocks a metric layout shows while it loads: the Charts' chart cards or the Totals' cards.
 */
export function LayoutSkeleton(
  properties: Readonly<LayoutSkeletonProperties>,
): ReactNode {
  const { className, labelId, layout } = properties;

  // 🪝 Hooks
  const { keys: chartKeys } = useListKeys("chart", CHART_COLUMNS.length);
  const { keys: cardKeys } = useListKeys("card", CARD_COUNT);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="layout-skeleton"
      style={{ display: "contents" }}
    >
      <div
        aria-hidden="true"
        className={`${GRID_CLASS_NAMES[layout]} ${REDUCED_MOTION}`}
      >
        {layout === "charts"
          ? CHART_COLUMNS.map((columns, index) => (
              <SkeletonChartCard
                key={chartKeys[index]}
                columns={columns}
              />
            ))
          : cardKeys.map((key) => <SkeletonTotalCard key={key} />)}
      </div>
      <span
        className="sr-only"
        id={labelId}
      >
        {LABELS[layout]}
      </span>
    </div>
  );
}
