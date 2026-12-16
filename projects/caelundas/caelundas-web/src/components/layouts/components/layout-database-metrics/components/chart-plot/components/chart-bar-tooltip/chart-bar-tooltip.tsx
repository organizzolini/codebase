import { ChartTooltipContent } from "@codebase/presentation";

import { useCharts } from "../../../../hooks/use-charts/use-charts";

import { ChartTooltipHeading } from "./components/chart-tooltip-heading/chart-tooltip-heading";
import { ChartTooltipRow } from "./components/chart-tooltip-row/chart-tooltip-row";

import type { ChartBar } from "../../../layout-database-charts/layout-database-charts.types";
import type { ReactNode } from "react";
import type { TooltipContentProps } from "recharts";

// 🔖 Type

/**
 * What the chart hands its tooltip, plus its source bars.
 */
export interface ChartBarTooltipProperties {
  bars: readonly ChartBar[];
  className?: string;
  tooltip: TooltipContentProps;
}

// 🧩 Component

/**
 * Renders the hovered group's label and change, then the first pieces of its bar with their values and shares, and the previous period's.
 */
export function ChartBarTooltip(
  properties: Readonly<ChartBarTooltipProperties>,
): ReactNode {
  const { bars, className, tooltip } = properties;

  // 🪝 Hooks
  const { findChartSegment, isMonochrome, limitTooltipRows } = useCharts();

  // 🏗 Setup
  const bar = bars.find((candidate) => candidate.id === tooltip.label);
  const { hidden, shown } = limitTooltipRows(tooltip.payload);
  const plain = isMonochrome(bars);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (bar === undefined) {
    return null;
  }

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="chart-bar-tooltip"
    >
      <ChartTooltipContent
        active={tooltip.active}
        formatter={(_value, name) => (
          <ChartTooltipRow
            className="contents"
            plain={plain}
            previousText={bar.previousText}
            segment={findChartSegment(bar, Number(name))}
          />
        )}
        label={tooltip.label}
        labelFormatter={() => (
          <ChartTooltipHeading
            bar={bar}
            className="contents"
            hidden={hidden}
          />
        )}
        payload={shown}
      />
    </div>
  );
}
