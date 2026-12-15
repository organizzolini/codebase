import { useId } from "react";

import { Button } from "@codebase/presentation";

import { LayoutGroupsError } from "../../../../../layout-groups-provider/components/layout-groups-error/layout-groups-error";
import { useGroupLevels } from "../../../../../layout-groups-provider/hooks/use-group-levels/use-group-levels";
import { useLayoutOpen } from "../../../../../layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-open/use-layout-open";
import { useLayoutSync } from "../../../../../layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-sync/use-layout-sync";
import { LayoutSkeleton } from "../../../../../layouts-skeleton/components/layout-skeleton/layout-skeleton";
import { useLayoutMetricGroups } from "../../hooks/use-layout-metric-groups/use-layout-metric-groups";
import { useLayoutMetrics } from "../../hooks/use-layout-metrics/use-layout-metrics";
import { toMetricQuery } from "../../hooks/use-layout-metrics/use-layout-metrics.utilities";

import { EventDatabaseTotals } from "./components/event-database-totals/event-database-totals";
import { useLayoutDatabaseTotals } from "./hooks/use-layout-database-totals/use-layout-database-totals";

import type { MetricLayoutProperties } from "../../layout-database-metrics.types";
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
  const { className, compare, groupColors, onPageChange, timeZone } =
    properties;

  // 🪝 Hooks
  // The shared open groups are read beside the metrics, so the stacks of the two stay shallow.
  const shared = useLayoutOpen();
  const read = useLayoutMetrics(properties);
  const query = toMetricQuery({ ...properties, ...read });
  // The levels are read here, at the top, so the stack of a read stays shallow beneath the layout.
  const levels = useGroupLevels(query, shared.read, shared.prune);
  useLayoutSync({ levels, onPageChange, open: shared, query });

  const grouped = useLayoutMetricGroups(levels, {
    open: shared,
    sort: properties.sort,
  });
  const {
    cards,
    data,
    error,
    expanded,
    groups,
    isLoading,
    readError,
    refetch,
    status,
    toggle,
  } = useLayoutDatabaseTotals({ grouped, levels, read });
  const labelId = useId();

  // 🏗 Setup
  // Named by the skeleton's own announcement, which it does not repeat.
  const pending =
    data === undefined || isLoading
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
      <LayoutGroupsError
        error={readError}
        subject="totals"
      />
      {data === undefined || isLoading ? (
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
              groups={groups}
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
