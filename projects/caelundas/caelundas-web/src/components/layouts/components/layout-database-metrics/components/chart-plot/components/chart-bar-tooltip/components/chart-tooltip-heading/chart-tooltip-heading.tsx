import type { ChartBar } from "../../../../../layout-database-charts/layout-database-charts.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The hovered bar.
 */
export interface ChartTooltipHeadingProperties {
  bar: ChartBar;
  className?: string;
}

// 🧩 Component

/**
 * Renders the group's label, and its change against the previous period when compared.
 */
export function ChartTooltipHeading(
  properties: Readonly<ChartTooltipHeadingProperties>,
): ReactNode {
  const { bar, className } = properties;
  const { change } = bar;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="chart-tooltip-heading"
    >
      <span className="block">{bar.label}</span>
      {change === undefined ? null : (
        <span
          className="text-muted-foreground block font-normal"
          data-testid="chart-tooltip-change"
        >
          {change.percentText === ""
            ? change.text
            : `${change.text} (${change.percentText})`}
        </span>
      )}
    </div>
  );
}
