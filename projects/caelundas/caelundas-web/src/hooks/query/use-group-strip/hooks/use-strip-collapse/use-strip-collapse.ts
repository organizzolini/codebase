import { createElement, use, useMemo } from "react";

import { TableGroupsContext } from "../../../../../components/calendar-display/calendar-table/components/table-groups-provider/table-groups-provider.constants";
import { isMetricView } from "../../../../../components/calendar-display/events-calendar/components/calendar-views/calendar-views.utilities";
import { TAG_PARENT } from "../../../../../components/calendar-query/calendar-group-strip/calendar-group-strip.constants";
import { TagIcon } from "../../../../../components/calendar-query/tag-icon/tag-icon";
import { NONE_OPEN } from "../../../../metrics/use-metric-layout/use-metric-layout.constants";

import type { CalendarViewName } from "../../../../../components/calendar-display/events-calendar/components/calendar-views/calendar-views.types";
import type {
  UseStripCollapseProperties,
  UseStripCollapseResult,
} from "./use-strip-collapse.types";
import type { CascaderNode } from "@codebase/presentation";

// 🧩 Hook

/**
 * Builds the collapse handlers and tag parent of a strip.
 */
export function useStripCollapse(
  properties: Readonly<UseStripCollapseProperties>,
): UseStripCollapseResult {
  // 🪝 Hooks
  const { hasGroupRows } = properties;
  const groups = use(TableGroupsContext);

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * What a chip's menu offers a run's levels: collapse or expand.
     */
    const getCollapseHandlers = (
      view: CalendarViewName,
      levels: readonly number[],
    ): {
      onCollapseAll: (() => void) | undefined;
      onExpandAll: (() => void) | undefined;
    } => {
      const hasGroups = hasGroupRows(view);
      // The Charts and Totals show only the top-level groups until a group is toggled, whatever lazy first path the state holds.
      const base =
        isMetricView(view) && !groups.state.touched ? NONE_OPEN : undefined;

      return {
        onCollapseAll:
          hasGroups && groups.canCollapse(levels, base)
            ? () => {
                groups.collapseAll(levels, base);
              }
            : undefined,
        onExpandAll:
          hasGroups && groups.canExpand(levels, base)
            ? () => {
                groups.expandAll(levels, base);
              }
            : undefined,
      };
    };
    /**
     * The row above the tag roots: the tags as a whole.
     */
    const createTagParent = (roots: CascaderNode[]): CascaderNode => {
      return {
        ...TAG_PARENT,
        children: roots,
        icon: createElement(TagIcon, { name: "tags" }),
      };
    };

    return { createTagParent, getCollapseHandlers };
  }, [groups, hasGroupRows]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
