import { ArrowUpDown, Funnel, ListTree } from "lucide-react";

import { ContextMenuContent } from "@codebase/presentation";

import { useEventQueryFilter } from "../../hooks/use-event-query-filter/use-event-query-filter";
import { useEventQueryGroup } from "../../hooks/use-event-query-group/use-event-query-group";
import { useEventQuerySort } from "../../hooks/use-event-query-sort/use-event-query-sort";
import { useMenuClick } from "../../hooks/use-menu-click/use-menu-click";
import { EventMenuSubmenu } from "../event-menu-submenu/event-menu-submenu";

import type { CalendarEventRecord } from "../../../../../index-calendar/components/layout-groups-provider/hooks/use-kept-groups/events-api.types";
import type { EventQueryValue } from "../../event-menu.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The event, and the query its choices read and change.
 */
export interface EventMenuContentProperties {
  className?: string;
  event: CalendarEventRecord;
  query: EventQueryValue;
}

// 🧩 Component

/**
 * Renders an event's menu of Group by, Sort by and Filter by, built when it opens.
 */
export function EventMenuContent(
  properties: Readonly<EventMenuContentProperties>,
): ReactNode {
  const { className = "contents", event, query } = properties;

  // 🪝 Hooks
  const { buildFilterSections } = useEventQueryFilter();
  const { stopMenuClick } = useMenuClick();
  const { buildGroupSections } = useEventQueryGroup();
  const { buildSortSections } = useEventQuerySort();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="event-menu-content"
    >
      <ContextMenuContent onClick={stopMenuClick}>
        <EventMenuSubmenu
          icon={<ListTree aria-hidden="true" />}
          items={buildGroupSections(event, query)}
          label="Group by"
        />
        <EventMenuSubmenu
          icon={<ArrowUpDown aria-hidden="true" />}
          items={buildSortSections(event, query)}
          label="Sort by"
        />
        <EventMenuSubmenu
          icon={<Funnel aria-hidden="true" />}
          items={buildFilterSections(event, query)}
          label="Filter by"
        />
      </ContextMenuContent>
    </div>
  );
}
