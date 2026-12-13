import { useId } from "react";

import { Button } from "@codebase/presentation";

import { useLayoutDatabaseTotals } from "../../../hooks/layout-database/use-layout-database-totals/use-layout-database-totals";
import { useLayoutMetricGroups } from "../../../hooks/layout-database/use-layout-metric-groups/use-layout-metric-groups";
import { useLayoutMetrics } from "../../../hooks/layout-database/use-layout-metrics/use-layout-metrics";
import { EventDatabaseTotals } from "../../events/event-database-totals/event-database-totals";
import { LayoutSkeleton } from "../../layout-states/layout-skeleton/layout-skeleton";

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
  const { className, compare, groupColors, timeZone } = properties;

  // 🪝 Hooks
  const read = useLayoutMetrics(properties);
  const groups = useLayoutMetricGroups(read.data, {
    rootsUntilTouched: true,
    sort: properties.sort,
  });
  const { cards, data, error, expanded, refetch, status, toggle } =
    useLayoutDatabaseTotals({ ...properties, groups, read });
  const labelId = useId();

  // 🏗 Setup
  // Named by the skeleton's own announcement, which it does not repeat.
  const pending =
    data === undefined
      ? ({ "aria-labelledby": labelId, role: "region" } as const)
      : {};

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (status === "error") {
    return (
      <div
        className={className}
        data-testid="layout-database-totals"
      >
        <div
          className="flex flex-col items-start gap-2 p-4"
          role="alert"
        >
          <p>{error?.message}</p>
          <Button
            onClick={refetch}
            size="sm"
            variant="outline"
          >
            Retry
          </Button>
        </div>
      </div>
    );
  }

  // 🎨 Markup
  return (
    <div
      aria-busy={status === "loading"}
      className={className}
      data-testid="layout-database-totals"
      {...pending}
    >
      {data === undefined ? (
        <LayoutSkeleton
          labelId={labelId}
          layout="totals"
        />
      ) : (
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
              groups={data.groups}
              metric={metric}
              onToggle={toggle}
              timeZone={timeZone}
              total={total}
            />
          ))}
        </section>
      )}
    </div>
  );
}
