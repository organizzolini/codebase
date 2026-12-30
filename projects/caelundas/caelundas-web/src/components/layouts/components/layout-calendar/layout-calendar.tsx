import { useMemo } from "react";

import { LayoutGroupsError } from "../../../calendar-page/components/index-calendar/components/layout-groups-provider/components/layout-groups-error/layout-groups-error";
import { useGroupFacets } from "../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/use-group-facets";
import { useLayoutOpen } from "../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-open/use-layout-open";
import { useLayoutPaging } from "../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-paging/use-layout-paging";
import { useLayoutSync } from "../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-sync/use-layout-sync";
import { DRAWN_PLACES } from "../layout-sections/calendar-reads.constants";

import { LayoutCalendarFrame } from "./components/layout-calendar-frame/layout-calendar-frame";
import { useAttributeIndex } from "./hooks/use-layout-calendar-groups/hooks/use-attribute-index/use-attribute-index";
import { useLayoutCalendarGroups } from "./hooks/use-layout-calendar-groups/use-layout-calendar-groups";
import {
  CalendarGroupsContext,
  NO_GROUPING,
  NO_VALUED_ATTRIBUTES,
} from "./layout-calendar.constants";

import type { CalendarLayoutProperties } from "./layout-calendar.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The calendar's events and layout, and its class name.
 */
export interface LayoutCalendarProperties extends CalendarLayoutProperties {
  className?: string;
}

// 🧩 Component

/**
 * Renders the year, month, week or day in the vendored event calendar; its cells draw the loader's groups as pills.
 */
export function LayoutCalendar(
  properties: Readonly<LayoutCalendarProperties>,
): ReactNode {
  const {
    className,
    colorOf,
    groupColors,
    grouping = NO_GROUPING,
    icons = false,
    layout,
    tree,
    valuedAttributes = NO_VALUED_ATTRIBUTES,
  } = properties;

  // 🪝 Hooks
  const { createAttributeIndex } = useAttributeIndex();
  // The loader read the tree; only the facets a group opens are read here, at the top, so the stack of a read stays shallow beneath the calendar.
  // Each layout opens groups in the places it draws: days, months, or the all-day section.
  const open = useLayoutOpen(DRAWN_PLACES[layout]);
  const facets = useGroupFacets(tree, open.read, open.prune);
  useLayoutPaging({ ...facets, open: open.read });
  const { value: shared } = useLayoutCalendarGroups({
    colorOf,
    dispatch: open.dispatch,
    expanded: open.state.expanded,
    failed: facets.failed,
    groupColors,
    grouping,
    groups: facets.groups,
    icons,
    spans: tree?.query.extras?.spans,
    valuedAttributes,
  });
  const { fields } = shared;
  const attributes = useMemo(
    () => createAttributeIndex(fields),
    [createAttributeIndex, fields],
  );
  useLayoutSync({ facets, open, query: tree?.query });

  // 🏗 Setup

  // 💪 Handlers
  // ♻️ Lifecycle

  // 🏁 Early Returns
  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="layout-calendar"
      style={{ display: "contents" }}
    >
      <LayoutGroupsError
        error={facets.error}
        onRetry={facets.retry}
        subject="calendar"
      />
      <CalendarGroupsContext value={shared}>
        <LayoutCalendarFrame
          {...properties}
          attributes={attributes}
          className="contents"
          fields={fields}
          opening={shared}
        />
      </CalendarGroupsContext>
    </div>
  );
}
