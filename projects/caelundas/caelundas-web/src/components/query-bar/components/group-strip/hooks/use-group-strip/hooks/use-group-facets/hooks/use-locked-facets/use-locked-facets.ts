import { createElement } from "react";

import { TagIcon } from "../../../../../../../../../calendar-page/components/index-calendar/components/tag-icon/tag-icon";
import { useLayoutQuery } from "../../../../../../../layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/use-layout-query";
import {
  DEFAULT_TIMELINE_SCALE,
  LAYOUT_LABELS,
} from "../../../../../../../layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.constants";
import {
  DERIVED_PERIOD_ICONS,
  DERIVED_PERIOD_LABELS,
} from "../../../../../use-group-query/event-groups.constants";

import {
  LOCKED_CALENDAR_GROUPS,
  LOCKED_TIMELINE_GROUPS,
} from "./use-locked-facets.constants";

import type { LayoutName } from "../../../../../../../layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.types";
import type { QueryFacetModel } from "../../../../../../../query-strip/query-strip.types";
import type { DerivedPeriodId } from "../../../../../use-group-query/event-groups.types";
import type { UseLockedFacetsResult } from "./use-locked-facets.types";

// 🧩 Hook

/**
 * Gives the facets a layout sets itself: a calendar's before the user's groups, the timeline's after, none reaching the link.
 */
export function useLockedFacets(layout: LayoutName): UseLockedFacetsResult {
  // 🪝 Hooks
  const { value: linked } = useLayoutQuery();

  // 🏗 Setup
  const scale = linked["layout.scale"] ?? DEFAULT_TIMELINE_SCALE;
  const isTimeline = layout === "timeline";
  const reason = `Set by the ${LAYOUT_LABELS[layout]} layout`;
  const toFacets = (periods: readonly DerivedPeriodId[]): QueryFacetModel[] =>
    periods.map((period) => ({
      icon: createElement(TagIcon, { name: DERIVED_PERIOD_ICONS[period] }),
      key: `locked-${period}`,
      label: DERIVED_PERIOD_LABELS[period],
      lockedReason: reason,
    }));

  const after = isTimeline ? toFacets(LOCKED_TIMELINE_GROUPS[scale]) : [];
  const before = isTimeline
    ? []
    : toFacets(LOCKED_CALENDAR_GROUPS[layout] ?? []);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    after,
    before,
    names: {
      after: after.map((facet) => facet.label),
      before: before.map((facet) => facet.label),
    },
  };
}
