import { useId } from "react";

import { LayoutSkeleton } from "../../../../../layouts-skeleton/components/layout-skeleton/layout-skeleton";

import type { MetricLayoutName } from "../../../../../query-bar/hooks/use-layout-parameters/layout-names.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The metric layout still loading.
 */
export interface MetricsPendingProperties {
  className?: string;
  layout: MetricLayoutName;
}

// 🧩 Component

/**
 * Renders the skeleton of the layout it names while the load's metrics are on their way.
 */
export function MetricsPending(
  properties: Readonly<MetricsPendingProperties>,
): ReactNode {
  const { className, layout } = properties;

  // 🪝 Hooks
  const labelId = useId();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  // Named by the skeleton's own announcement, which it does not repeat.
  return (
    <div
      aria-busy="true"
      aria-labelledby={labelId}
      className={className}
      data-testid="metrics-pending"
      role="region"
    >
      <LayoutSkeleton
        labelId={labelId}
        layout={layout}
      />
    </div>
  );
}
