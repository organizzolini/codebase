import { ArrowUpDown, Funnel, ListTree } from "lucide-react";

import { ContextMenuContent } from "@codebase/presentation";

import { useFilterSections } from "../../../../../hooks/query/use-filter-sections/use-filter-sections";
import { useGroupSections } from "../../../../../hooks/query/use-query-menu/hooks/use-group-sections/use-group-sections";
import { useMenuClick } from "../../../../../hooks/query/use-query-menu/hooks/use-menu-click/use-menu-click";
import { useSortSections } from "../../../../../hooks/query/use-query-menu/hooks/use-sort-sections/use-sort-sections";
import { EventQuerySubmenu } from "../event-query-submenu/event-query-submenu";

import type { CalendarEventRecord } from "../../../../calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { EventQueryValue } from "../../event-query-menu.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The event, and the query its choices read and change.
 */
export interface EventQueryContentProperties {
  className?: string;
  event: CalendarEventRecord;
  query: EventQueryValue;
}

// 🧩 Component

/**
 * Renders an event's menu of Group by, Sort by and Filter by, built when it opens.
 */
export function EventQueryContent(
  properties: Readonly<EventQueryContentProperties>,
): ReactNode {
  const { className, event, query } = properties;

  // 🪝 Hooks
  const { buildGroupSections } = useGroupSections();

  const { buildSortSections } = useSortSections();

  const { stopMenuClick } = useMenuClick();

  const { buildFilterSections } = useFilterSections();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <ContextMenuContent
      className={className}
      data-testid="event-query-content"
      onClick={stopMenuClick}
    >
      <EventQuerySubmenu
        icon={<ListTree aria-hidden="true" />}
        items={buildGroupSections(event, query)}
        label="Group by"
      />
      <EventQuerySubmenu
        icon={<ArrowUpDown aria-hidden="true" />}
        items={buildSortSections(event, query)}
        label="Sort by"
      />
      <EventQuerySubmenu
        icon={<Funnel aria-hidden="true" />}
        items={buildFilterSections(event, query)}
        label="Filter by"
      />
    </ContextMenuContent>
  );
}
