import { createElement } from "react";

import {
  DERIVED_PERIOD_ICONS,
  DERIVED_PERIOD_LABELS,
} from "../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.constants";
import {
  LOCKED_CALENDAR_GROUPS,
  LOCKED_TIMELINE_GROUPS,
} from "../../../components/querying/query-bar/components/group-strip/components/event-group-model/locked-groups.constants";
import { TagIcon } from "../../../components/tags/tag-icon/tag-icon";
import {
  DEFAULT_TIMELINE_SCALE,
  LAYOUT_LABELS,
} from "../../layouts/use-layout-parameters/layout-names.constants";
import { useLayoutQuery } from "../../query/use-layout-query/use-layout-query";

import type { QueryFacetModel } from "../../../components/controls/query-strip/query-strip.types";
import type { DerivedPeriodId } from "../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { LayoutName } from "../../layouts/use-layout-parameters/layout-names.types";
import type { UseLockedFacetsResult } from "./use-locked-facets.types";

// 🧩 Hook

/**
 * Gives the facets a layout sets itself: a calendar's periods before the user's groups, the timeline's after them, none of which reach the link.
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
