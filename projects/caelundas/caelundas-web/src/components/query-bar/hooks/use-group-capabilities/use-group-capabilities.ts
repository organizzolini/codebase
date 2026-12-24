import { createElement, use, useCallback, useMemo } from "react";

import { LayoutGroupsContext } from "../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/use-layout-group-expansion.constants";
import { TagIcon } from "../../../calendar-page/components/index-calendar/components/tag-icon/tag-icon";
import { readDateView } from "../../components/date-facet/date-facet.utilities";
import { useLayoutQuery } from "../../components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/use-layout-query";
import {
  DEFAULT_TIMELINE_SCALE,
  LAYOUT_LABELS,
} from "../../components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.constants";
import { isMetricLayout } from "../../components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.utilities";
import {
  DERIVED_PERIOD_ICONS,
  DERIVED_PERIOD_LABELS,
} from "../use-group-query/event-groups.constants";

import {
  COLOR_HINT,
  LOCKED_CALENDAR_GROUPS,
  LOCKED_TIMELINE_GROUPS,
} from "./use-group-capabilities.constants";

import type { LayoutName } from "../../components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.types";
import type { DerivedPeriodId } from "../use-group-query/event-groups.types";
import type { UseGroupCapabilitiesResult } from "./use-group-capabilities.types";
import type { QueryFacetModel } from "@codebase/presentation";

// 🧩 Hook

/**
 * Gives what the shared Group strip cannot know: which levels open and close, the hint, and the layout's own facets.
 */
export function useGroupCapabilities(
  layout: LayoutName,
): UseGroupCapabilitiesResult {
  // 🪝 Hooks
  const groups = use(LayoutGroupsContext);
  const { value: linked } = useLayoutQuery();
  const scale =
    readDateView(linked.filter, layout).scale ?? DEFAULT_TIMELINE_SCALE;

  // 🏗 Setup
  // A calendar's periods go before the user's groups, the timeline's after; none reaches the link.
  const facets = useMemo(() => {
    const reason = `Set by the ${LAYOUT_LABELS[layout]} layout`;
    const toFacets = (periods: readonly DerivedPeriodId[]): QueryFacetModel[] =>
      periods.map((period) => ({
        icon: createElement(TagIcon, { name: DERIVED_PERIOD_ICONS[period] }),
        key: `locked-${period}`,
        label: DERIVED_PERIOD_LABELS[period],
        lockedReason: reason,
      }));

    return layout === "timeline"
      ? { after: toFacets(LOCKED_TIMELINE_GROUPS[scale]), before: [] }
      : { after: [], before: toFacets(LOCKED_CALENDAR_GROUPS[layout] ?? []) };
  }, [layout, scale]);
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
    facets,
    hint: hasRows ? undefined : COLOR_HINT,
    onCollapseAll,
    onExpandAll,
  };
}
