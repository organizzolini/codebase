import { ChevronDown, ChevronRight } from "lucide-react";

import { AttributeLead } from "../../../../../../../calendar-page/components/index-calendar/components/attribute-lead/attribute-lead";
import { useOpenGroups } from "../../../../../../hooks/use-open-groups/use-open-groups";
import { useMetricCompact } from "../../../../hooks/use-metric-compact/use-metric-compact";
import { useMetricValues } from "../../../../hooks/use-metric-values/use-metric-values";
import { TotalsChange } from "../totals-change/totals-change";

import { TotalsShareBar } from "./components/totals-share-bar/totals-share-bar";
import { NEUTRAL_COLOR } from "./event-group-database-totals.constants";
import { useTotalsSubtotal } from "./hooks/use-totals-subtotal/use-totals-subtotal";

import type { MetricFieldsFragment } from "../../../../../../../../graphql/generated/operations";
import type { MetricNode } from "../../../../../../../calendar-frame/events-api.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * A group, its metric and whole, how it opens, and children.
 */
export interface EventGroupDatabaseTotalsProperties {
  /**
   * The cards of the group's subgroups, shown when it is open.
   */
  children?: ReactNode;
  className?: string;
  color?: string | undefined;
  compare: boolean;
  metric: MetricFieldsFragment;
  node: MetricNode;
  onToggle: (id: string) => void;
  open: boolean;
  timeZone?: string | undefined;
  whole: null | number;
}

// 🧩 Component

/**
 * Renders a group as a nested card: swatch, name, compact value, share and change; a button when it has subgroups.
 */
export function EventGroupDatabaseTotals(
  properties: Readonly<EventGroupDatabaseTotalsProperties>,
): ReactNode {
  const {
    children,
    className,
    color,
    compare,
    metric,
    node,
    onToggle,
    open,
    timeZone,
    whole,
  } = properties;
  const { group, isExpandable } = node;

  // 🪝 Hooks
  const { formatMetricValueCompact } = useMetricCompact();
  const { formatMetricValue } = useMetricValues();
  const { readRowFigures } = useTotalsSubtotal();
  const { getCardStyle } = useOpenGroups();

  // 🏗 Setup
  const { previous, share, value } = readRowFigures(group, metric, whole);
  const full = formatMetricValue(metric, value, timeZone);
  const brief = formatMetricValueCompact(metric, value, timeZone);
  const abbreviated = brief !== full;
  const Chevron = open ? ChevronDown : ChevronRight;
  const fill = color ?? NEUTRAL_COLOR;
  const label = (
    <>
      <span
        aria-hidden="true"
        className="size-2.5 shrink-0 rounded-full"
        data-testid="totals-swatch"
        style={{ background: fill }}
      />
      <AttributeLead
        icon={undefined}
        id={group.key ?? undefined}
        label={group.label}
      />
      <span className="truncate">{group.label}</span>
    </>
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="event-group-database-totals"
    >
      <div
        className="flex flex-col gap-1.5 rounded-md border p-2"
        data-testid="totals-subtotal"
        style={getCardStyle(color ?? null)}
      >
        <div className="flex items-center gap-2 text-sm">
          {isExpandable ? (
            <button
              aria-expanded={open}
              className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-sm text-left"
              onClick={() => {
                onToggle(group.id);
              }}
              type="button"
            >
              <Chevron
                aria-hidden="true"
                className="size-3.5 shrink-0"
              />
              {label}
            </button>
          ) : (
            <div className="flex min-w-0 flex-1 items-center gap-2">
              <span
                aria-hidden="true"
                className="size-3.5 shrink-0"
              />
              {label}
            </div>
          )}
          <span
            className="shrink-0 font-medium tabular-nums"
            title={full}
          >
            <span aria-hidden={abbreviated}>{brief}</span>
            {abbreviated ? <span className="sr-only">{full}</span> : null}
          </span>
        </div>
        {compare ? (
          <TotalsChange
            className="flex pl-5.5"
            metric={metric}
            previous={previous}
            timeZone={timeZone}
            value={value}
          />
        ) : null}
        <TotalsShareBar
          className="contents"
          color={fill}
          share={share}
        />
        {children}
      </div>
    </div>
  );
}
