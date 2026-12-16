import { createElement } from "react";

import {
  DERIVED_PERIOD_ICONS,
  DERIVED_PERIOD_LABELS,
} from "../../../../../../../../../../hooks/use-group-query/event-groups.constants";
import { useLayoutQuery } from "../../../../../../../../../../hooks/use-layout-parameters/hooks/use-layout-query/use-layout-query";
import {
  DEFAULT_TIMELINE_SCALE,
  LAYOUT_LABELS,
} from "../../../../../../../../../../hooks/use-layout-parameters/layout-names.constants";
import { TagIcon } from "../../../../../../../tag-icon/tag-icon";

import {
  LOCKED_CALENDAR_GROUPS,
  LOCKED_TIMELINE_GROUPS,
} from "./use-locked-facets.constants";

import type { DerivedPeriodId } from "../../../../../../../../../../hooks/use-group-query/event-groups.types";
import type { LayoutName } from "../../../../../../../../../../hooks/use-layout-parameters/layout-names.types";
import type { QueryFacetModel } from "../../../../../../../query-strip/query-strip.types";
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
