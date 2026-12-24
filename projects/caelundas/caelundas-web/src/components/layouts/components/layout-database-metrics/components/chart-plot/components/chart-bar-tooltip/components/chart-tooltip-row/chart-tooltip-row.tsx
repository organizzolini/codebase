import {
  DEFAULT_FILL,
  MONOCHROME_FILL,
  MONOCHROME_STROKE,
} from "../../../../../layout-database-charts/layout-database-charts.constants";

import type { ChartBar } from "../../../../../layout-database-charts/layout-database-charts.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * A bar's value, or the previous period's.
 */
export interface ChartTooltipRowProperties {
  /**
   * The hovered bar; none for the previous period's row.
   */
  bar: ChartBar | undefined;
  className?: string;
  /**
   * Whether the swatch is black with a white border, as when colors are off.
   */
  plain?: boolean;
  previousText: string;
}

// 🧩 Component

/**
 * Renders one line of a tooltip: a swatch in the bar's color, its label, and its value with its share.
 */
export function ChartTooltipRow(
  properties: Readonly<ChartTooltipRowProperties>,
): ReactNode {
  const { bar, className, plain = false, previousText } = properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (bar === undefined) {
    return (
      <div
        className={className}
        data-testid="chart-tooltip-row"
      >
        <span className="size-2.5 shrink-0 rounded-[2px] border border-dashed" />
        <span className="text-muted-foreground">Previous period</span>
        <span className="ml-auto font-mono font-medium tabular-nums">
          {previousText}
        </span>
      </div>
    );
  }

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="chart-tooltip-row"
    >
      <span
        className="size-2.5 shrink-0 rounded-[2px]"
        style={
          plain
            ? {
                backgroundColor: MONOCHROME_FILL,
                border: `1px solid ${MONOCHROME_STROKE}`,
              }
            : { backgroundColor: bar.color ?? DEFAULT_FILL }
        }
      />
      <span className="text-muted-foreground">{bar.label}</span>
      <span className="ml-auto font-mono font-medium tabular-nums">
        {bar.share === "" ? bar.text : `${bar.text} (${bar.share})`}
      </span>
    </div>
  );
}
