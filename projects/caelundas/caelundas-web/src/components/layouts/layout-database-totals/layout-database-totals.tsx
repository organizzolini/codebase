import { useRangeNavigation } from "../../../hooks/layout-database-table/use-range-navigation/use-range-navigation";
import { useLayoutOpen } from "../../../hooks/layouts/use-layout-group-expansion/hooks/use-layout-open/use-layout-open";
import { useLayoutSync } from "../../../hooks/layouts/use-layout-group-expansion/hooks/use-layout-sync/use-layout-sync";
import { useLayoutDatabaseTotals } from "../../../hooks/metrics/use-layout-database-totals/use-layout-database-totals";
import { useLayoutMetricGroups } from "../../../hooks/metrics/use-layout-metric-groups/use-layout-metric-groups";
import { useGroupLevels } from "../../../hooks/query-data/use-group-levels/use-group-levels";
import { EventDatabaseTotals } from "../../events/event-database-totals/event-database-totals";
import { LayoutGroupsError } from "../../layout-states/layout-groups-error/layout-groups-error";

import type { MetricLayoutProperties } from "../layout-database-metrics/metrics-layout.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * What the cards read and the toolbar's hooks.
 */
export interface LayoutDatabaseTotalsProperties extends MetricLayoutProperties {
  className?: string;
}

// 🧩 Component

/**
 * Renders a card for each metric with its total and change against the period before, and the groups it breaks down into.
 */
export function LayoutDatabaseTotals(
  properties: Readonly<LayoutDatabaseTotalsProperties>,
): ReactNode {
  const { className, compare, groupColors, timeZone, tree } = properties;

  // 🪝 Hooks
  // The shared open groups are read beside the metrics, so the stacks of the two stay shallow.
  const shared = useLayoutOpen();
  const read = properties.loadedMetrics;
  useRangeNavigation({
    anchor: properties.anchor,
    lastDay: properties.lastDay,
    onNavigationChange: properties.onNavigationChange,
    onRangeChange: properties.onRangeChange,
    timeZone: properties.timeZone,
  });
  // The loader read the tree; only the levels a group opens are read here, at the top, so the stack of a read stays shallow beneath the layout.
  const levels = useGroupLevels(tree, shared.read, shared.prune);
  useLayoutSync({ levels, open: shared, query: tree?.query });

  const grouped = useLayoutMetricGroups(levels, {
    open: shared,
    sort: properties.sort,
  });
  const { cards, data, expanded, groups, readError, toggle } =
    useLayoutDatabaseTotals({ grouped, levels, read });

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="layout-database-totals"
    >
      <LayoutGroupsError
        error={readError}
        onRetry={levels.retry}
        subject="totals"
      />
      <section
        aria-label="Totals"
        className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4"
      >
        {data.total.length === 0 ? (
          <p className="text-muted-foreground text-sm">
            There are no totals to show for these days.
          </p>
        ) : null}
        {cards.map(({ metric, total }) => (
          <EventDatabaseTotals
            key={metric.slug}
            compare={compare}
            expanded={expanded}
            groupColors={groupColors}
            groups={groups}
            metric={metric}
            onToggle={toggle}
            timeZone={timeZone}
            total={total}
          />
        ))}
      </section>
    </div>
  );
}
