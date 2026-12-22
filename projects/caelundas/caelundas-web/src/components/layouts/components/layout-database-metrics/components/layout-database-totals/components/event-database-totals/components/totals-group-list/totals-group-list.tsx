import { LayoutGroupPlaceholder } from "../../../../../../../../../layouts-skeleton/components/layout-group-placeholder/layout-group-placeholder";
import { useTotals } from "../../../../hooks/use-totals/use-totals";
import { EventGroupDatabaseTotals } from "../../../event-group-database-totals/event-group-database-totals";

import { TOTALS_GRID_CLASS_NAME } from "./totals-group-list.constants";
import { toCardState } from "./totals-group-list.utilities";

import type { MetricFieldsFragment } from "../../../../../../../../../../graphql/generated/operations";
import type { MetricGroup } from "../../../../../../../../../calendar-frame/events-api.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Groups listed as cards, their open ancestors, and how they read.
 */
export interface TotalsGroupListProperties {
  /**
   * The open groups above the list, outermost first.
   */
  ancestors: readonly MetricGroup[];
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
  /**
   * The value the listed groups make up: their parent's, or the metric's total.
   */
  whole: null | number;
}

// 🧩 Component

/**
 * Renders groups as cards that open into their subgroups' cards.
 */
export function TotalsGroupList(
  properties: Readonly<TotalsGroupListProperties>,
): ReactNode {
  const {
    ancestors,
    className,
    compare,
    expanded,
    groupColors,
    groups,
    metric,
    onToggle,
    timeZone,
    whole,
  } = properties;

  // 🪝 Hooks
  const { findGroupColor, findGroupValue } = useTotals();

  // 🏗 Setup
  const cards: ReactNode[] = [];

  // A loop rather than a map keeps the call stack shallow.
  for (const group of groups) {
    const { children, isExpandable, open } = toCardState(group, expanded);
    const node = { ancestors, group, isExpandable };

    cards.push(
      <li
        key={group.id}
        className={open ? "@sm:col-span-2" : undefined}
      >
        <EventGroupDatabaseTotals
          color={findGroupColor(node, groupColors)}
          compare={compare}
          metric={metric}
          node={node}
          onToggle={onToggle}
          open={open}
          timeZone={timeZone}
          whole={whole}
        >
          {open ? (
            <div className="pl-2">
              {group.pending === undefined ? (
                <TotalsGroupList
                  ancestors={[...ancestors, group]}
                  className="contents"
                  compare={compare}
                  expanded={expanded}
                  groupColors={groupColors}
                  groups={children}
                  metric={metric}
                  onToggle={onToggle}
                  timeZone={timeZone}
                  whole={findGroupValue(group, metric.slug)}
                />
              ) : (
                // In the children's grid, so it takes one column as a child card does.
                <div className="@container">
                  <LayoutGroupPlaceholder
                    className={TOTALS_GRID_CLASS_NAME}
                    count={1}
                    shape="card"
                  />
                </div>
              )}
            </div>
          ) : null}
        </EventGroupDatabaseTotals>
      </li>,
    );
  }

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (groups.length === 0) {
    return null;
  }

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="totals-group-list"
    >
      <div className="@container flex flex-col gap-1.5">
        <ul className={TOTALS_GRID_CLASS_NAME}>{cards}</ul>
      </div>
    </div>
  );
}
