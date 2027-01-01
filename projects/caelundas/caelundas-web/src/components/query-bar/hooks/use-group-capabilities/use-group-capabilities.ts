import { createElement, use, useCallback, useMemo } from "react";

import { AttributeLead } from "../../../calendar-page/components/index-calendar/components/attribute-lead/attribute-lead";
import { LayoutGroupsContext } from "../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/use-layout-group-expansion.constants";
import { useCalendarDays } from "../../../calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days";
import { DERIVED_PERIOD_ICONS } from "../use-group-query/event-groups.constants";
import { useLayoutQuery } from "../use-layout-parameters/hooks/use-layout-query/use-layout-query";
import { LAYOUT_LABELS } from "../use-layout-parameters/layout-names.constants";
import {
  isDatabaseLayout,
  isHourLayout,
} from "../use-layout-parameters/layout-names.utilities";

import {
  COLOR_HINT,
  DIVIDE_HINT,
  LOCKED_CALENDAR_GROUPS,
  LOCKED_TIMELINE_GROUPS,
} from "./use-group-capabilities.constants";

import type { ValuedAttribute } from "../../../calendar-frame/events-api.types";
import type { DerivedPeriodId } from "../use-group-query/event-groups.types";
import type { LayoutName } from "../use-layout-parameters/layout-names.types";
import type { UseGroupCapabilitiesResult } from "./use-group-capabilities.types";
import type { QueryFacetModel } from "@codebase/presentation";

// 🧩 Hook

/**
 * Gives what the shared Group strip cannot know: which facets open and close, the hint, and the layout's own facets.
 */
export function useGroupCapabilities(
  layout: LayoutName,
  valuedAttributes: readonly ValuedAttribute[],
): UseGroupCapabilitiesResult {
  // 🪝 Hooks
  const groups = use(LayoutGroupsContext);
  const { value: linked } = useLayoutQuery();
  const { readTimelineScale } = useCalendarDays();
  const scale = readTimelineScale(linked.filtering?.rules);

  // 🏗 Setup
  // A calendar's periods go before the user's groups, the timeline's after; none reaches the link.
  const locked = useMemo(() => {
    // The answer names each period.
    const names = new Map(
      valuedAttributes.map(({ period, periodName }) => [period, periodName]),
    );
    const reason = `Set by the ${LAYOUT_LABELS[layout]} layout`;
    const toFacets = (periods: readonly DerivedPeriodId[]): QueryFacetModel[] =>
      periods.map((period) => {
        const label = names.get(period) ?? toWord(period);

        return {
          icon: createElement(AttributeLead, {
            icon: DERIVED_PERIOD_ICONS[period],
            label,
          }),
          key: `locked-${period}`,
          label,
          lockedReason: reason,
        };
      });

    return layout === "timeline"
      ? { after: toFacets(LOCKED_TIMELINE_GROUPS[scale]), before: [] }
      : { after: [], before: toFacets(LOCKED_CALENDAR_GROUPS[layout] ?? []) };
  }, [valuedAttributes, layout, scale]);
  // The month and year have no rows to section: the first group only colors.
  const hasRows = isDatabaseLayout(layout) || layout === "timeline";
  const gridHint = isHourLayout(layout) ? DIVIDE_HINT : COLOR_HINT;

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
    hint: hasRows ? undefined : gridHint,
    locked,
    onCollapseAll,
    onExpandAll,
  };
}

// 🔏 Private Functions

/** A period's slug as a word, for while the answer that names it is unread. */
function toWord(slug: string): string {
  return `${slug.charAt(0).toUpperCase()}${slug.slice(1)}`;
}
