import { useOpenGroups } from "../../../hooks/events/use-open-groups/use-open-groups";
import { useTotals } from "../../../hooks/layout-database/use-layout-database-totals/hooks/use-totals/use-totals";
import { useMetricValues } from "../../../hooks/layout-database/use-metric-values/use-metric-values";
import { TotalsChange } from "../../event-groups/event-group-database-totals/components/totals-change/totals-change";
import { TagIcon } from "../../tags/tag-icon/tag-icon";

import { TotalsGroupList } from "./components/totals-group-list/totals-group-list";
import { FULL_PERCENT } from "./event-database-totals.constants";

import type {
  MetricFieldsFragment,
  MetricValueFieldsFragment,
} from "../../../graphql/generated/operations";
import type { MetricGroup } from "../../querying/query-bar/components/query-data/components/data-api/events-api.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * A metric's total, its groups, which are open, and how they read.
 */
export interface EventDatabaseTotalsProperties {
  className?: string;
  compare: boolean;
  /**
   * The ids of the groups that are open, shared with the table and the charts.
   */
  expanded: ReadonlySet<string>;
  groupColors?: ReadonlyMap<string, string> | undefined;
  groups: readonly MetricGroup[];
  metric: MetricFieldsFragment;
  onToggle: (id: string) => void;
  timeZone?: string | undefined;
  total: MetricValueFieldsFragment;
}

// 🧩 Component

/**
 * Renders a metric's total, change and meter, holding a nested card per group's subtotal.
 */
export function EventDatabaseTotals(
  properties: Readonly<EventDatabaseTotalsProperties>,
): ReactNode {
  const {
    className,
    compare,
    expanded,
    groupColors,
    groups,
    metric,
    onToggle,
    timeZone,
    total,
  } = properties;
  const { previous, value } = total;

  // 🪝 Hooks
  const { formatMetricValue } = useMetricValues();
  const { getSharePercent } = useTotals();
  const { getCardStyle } = useOpenGroups();

  // 🏗 Setup
  const meter =
    metric.unit === "NONE" ? getSharePercent(value, FULL_PERCENT) : null;

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="event-database-totals"
    >
      <article
        aria-label={metric.name}
        className="bg-card flex h-full flex-col gap-3 rounded-lg border p-4"
        data-metric={metric.slug}
        data-testid="totals-card"
        style={getCardStyle(null)}
      >
        <header
          className="text-muted-foreground flex items-center gap-2 text-sm"
          title={metric.note}
        >
          <TagIcon name={metric.icon} />
          <h3 className="font-medium">{metric.name}</h3>
        </header>
        <p
          className="text-3xl font-semibold tabular-nums"
          data-testid="totals-value"
        >
          {formatMetricValue(metric, value, timeZone)}
        </p>
        <p className="text-muted-foreground -mt-2 text-xs">{metric.note}</p>
        {compare ? (
          <TotalsChange
            metric={metric}
            previous={previous}
            timeZone={timeZone}
            value={value}
            showPrevious
          />
        ) : null}
        {meter === null ? null : (
          <div
            aria-label={metric.name}
            aria-valuemax={FULL_PERCENT}
            aria-valuemin={0}
            aria-valuenow={meter}
            className="bg-muted h-1 overflow-hidden rounded-full"
            data-testid="totals-meter"
            role="meter"
          >
            <div
              className="bg-primary h-full rounded-full"
              style={{ width: `${String(meter)}%` }}
            />
          </div>
        )}
        <TotalsGroupList
          ancestors={[]}
          compare={compare}
          expanded={expanded}
          groupColors={groupColors}
          groups={groups}
          metric={metric}
          onToggle={onToggle}
          timeZone={timeZone}
          whole={value}
        />
      </article>
    </div>
  );
}
