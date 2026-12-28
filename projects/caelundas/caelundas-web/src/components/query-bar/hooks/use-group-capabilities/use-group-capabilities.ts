import { createElement, use, useCallback, useMemo } from "react";

import { AttributeIcon } from "../../../calendar-page/components/index-calendar/components/attribute-icon/attribute-icon";
import { LayoutGroupsContext } from "../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/use-layout-group-expansion.constants";
import { fitScale } from "../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities";
import { DERIVED_PERIOD_ICONS } from "../use-group-query/event-groups.constants";
import { useLayoutQuery } from "../use-layout-parameters/hooks/use-layout-query/use-layout-query";
import { readDates } from "../use-layout-parameters/hooks/use-layout/date-rules.utilities";
import {
  DEFAULT_TIMELINE_SCALE,
  LAYOUT_LABELS,
} from "../use-layout-parameters/layout-names.constants";
import { isMetricLayout } from "../use-layout-parameters/layout-names.utilities";

import {
  COLOR_HINT,
  LOCKED_CALENDAR_GROUPS,
  LOCKED_TIMELINE_GROUPS,
} from "./use-group-capabilities.constants";

import type { FacetFieldsFragment } from "../../../calendar-frame/events-api.types";
import type { DerivedPeriodId } from "../use-group-query/event-groups.types";
import type {
  LayoutName,
  TimelineScale,
} from "../use-layout-parameters/layout-names.types";
import type { UseGroupCapabilitiesResult } from "./use-group-capabilities.types";
import type { QueryFacetModel, QueryFilterRule } from "@codebase/presentation";

// 🧩 Hook

/**
 * Gives what the shared Group strip cannot know: which levels open and close, the hint, and the layout's own facets.
 */
export function useGroupCapabilities(
  layout: LayoutName,
  facets: readonly FacetFieldsFragment[],
): UseGroupCapabilitiesResult {
  // 🪝 Hooks
  const groups = use(LayoutGroupsContext);
  const { value: linked } = useLayoutQuery();
  const scale = readTimelineScale(linked.filtering?.rules);

  // 🏗 Setup
  // A calendar's periods go before the user's groups, the timeline's after; none reaches the link.
  const locked = useMemo(() => {
    // The answer names each period.
    const names = new Map(
      facets.map(({ period, periodName }) => [period, periodName]),
    );
    const reason = `Set by the ${LAYOUT_LABELS[layout]} layout`;
    const toFacets = (periods: readonly DerivedPeriodId[]): QueryFacetModel[] =>
      periods.map((period) => ({
        icon: createElement(AttributeIcon, {
          name: DERIVED_PERIOD_ICONS[period],
        }),
        key: `locked-${period}`,
        label: names.get(period) ?? period,
        lockedReason: reason,
      }));

    return layout === "timeline"
      ? { after: toFacets(LOCKED_TIMELINE_GROUPS[scale]), before: [] }
      : { after: [], before: toFacets(LOCKED_CALENDAR_GROUPS[layout] ?? []) };
  }, [facets, layout, scale]);
  // Month, week and day have no rows to section: the first group only colors.
  const hasRows =
    layout === "table" || layout === "timeline" || isMetricLayout(layout);

  // 💪 Handlers
  const canCollapse = useCallback(
    (level: number): boolean => groups.canCollapse([level]),
    [groups],
  );
  const canExpand = useCallback(
    (level: number): boolean => groups.canExpand([level]),
    [groups],
  );
  const onCollapseAll = useCallback(
    (level: number): void => {
      groups.collapseAll([level]);
    },
    [groups],
  );
  const onExpandAll = useCallback(
    (level: number): void => {
      groups.expandAll([level]);
    },
    [groups],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    canCollapse,
    canExpand,
    facets: locked,
    hint: hasRows ? undefined : COLOR_HINT,
    onCollapseAll,
    onExpandAll,
  };
}

// 🔏 Private Functions

/** The timeline's scale over the link's days. */
function readTimelineScale(
  filter: readonly QueryFilterRule[] | undefined,
): TimelineScale {
  const dates = readDates(filter);

  return dates === undefined ? DEFAULT_TIMELINE_SCALE : fitScale(dates);
}
