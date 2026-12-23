import { TagIcon } from "../../../../../../../calendar-page/components/index-calendar/components/tag-icon/tag-icon";
import { ChartPlot } from "../../../chart-plot/chart-plot";

import { ChartBarRow } from "./components/chart-bar-row/chart-bar-row";
import { ChartSortButton } from "./components/chart-sort-button/chart-sort-button";

import type { MetricFieldsFragment } from "../../../../../../../../graphql/generated/operations";
import type { SortDirection } from "../../../../../../../query-bar/components/sort-strip/sort-strip.types";
import type { ChartBar } from "../../layout-database-charts.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * A metric, its bars, and how its sort button works.
 */
export interface MetricChartProperties {
  bars: readonly ChartBar[];
  className?: string;
  metric: MetricFieldsFragment;
  onOpen: (parent: string, id: string, color?: string) => void;
  /**
   * Cycles the sort by the metric; the sort button is absent without it.
   */
  onSort?: (() => void) | undefined;
  onToggle: (id: string, color?: string) => void;
  sortDirection?: SortDirection | undefined;
}

// 🧩 Component

/**
 * Renders a metric's chart: its icon, name and sort button, a column per group, and the groups as buttons.
 */
export function MetricChart(
  properties: Readonly<MetricChartProperties>,
): ReactNode {
  const { bars, className, metric, onOpen, onSort, onToggle, sortDirection } =
    properties;

  // 🪝 Hooks

  // 🏗 Setup
  const { icon, name: label, note: description } = metric;

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="metric-chart"
    >
      <section
        aria-label={label}
        className="flex min-w-0 flex-col gap-2 rounded-lg border p-3"
      >
        <header className="flex items-center justify-between gap-2">
          <h3
            className="flex min-w-0 items-center gap-2 font-medium"
            title={description}
          >
            <TagIcon name={icon} />
            <span className="truncate">{label}</span>
          </h3>
          {onSort === undefined ? null : (
            <ChartSortButton
              className="contents"
              direction={sortDirection}
              label={label}
              onClick={onSort}
            />
          )}
        </header>
        <p
          className="text-muted-foreground -mt-1 text-xs"
          data-testid="metric-chart-note"
        >
          {description}
        </p>
        <ChartPlot
          bars={bars}
          className="contents"
          metric={metric}
          onOpen={onOpen}
          onToggle={onToggle}
        />
        <ul className="sr-only focus-within:not-sr-only focus-within:flex focus-within:flex-wrap focus-within:gap-1">
          {bars.map((bar) => (
            <li key={bar.id}>
              <ChartBarRow
                bar={bar}
                onToggle={onToggle}
              />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
