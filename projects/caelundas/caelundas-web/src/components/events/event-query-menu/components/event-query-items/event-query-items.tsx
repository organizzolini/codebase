import { ArrowUpDown, Funnel, ListTree } from "lucide-react";

import { buildFilterSections } from "../event-query-content/components/event-query-filter/event-query-filter.utilities";
import { buildGroupSections } from "../event-query-content/components/event-query-group/event-query-group.utilities";
import { buildSortSections } from "../event-query-content/components/event-query-sort/event-query-sort.utilities";
import { QueryMenuOptionSubmenu } from "../query-menu-option-submenu/query-menu-option-submenu";
import { stopMenuClick } from "../query-menu-option-submenu/query-menu-option-submenu.utilities";

import type { CalendarEventRecord } from "../../../../calendar/events-calendar/components/calendar-loader/calendar-records.types";
import type { EventQueryValue } from "../../event-query-menu.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The event, and the query its choices read and change.
 */
export interface EventQueryItemsProperties {
  event: CalendarEventRecord;
  query: EventQueryValue;
}

// 🧩 Component

/**
 * Renders the choices of an event's menu, Group by, Sort by and Filter by, for a menu whose box something else draws.
 */
export function EventQueryItems(
  properties: Readonly<EventQueryItemsProperties>,
): ReactNode {
  const { event, query } = properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className="contents"
      data-testid="event-query-items"
      onClick={stopMenuClick}
      role="presentation"
    >
      <QueryMenuOptionSubmenu
        icon={<ListTree aria-hidden="true" />}
        items={buildGroupSections(event, query)}
        label="Group by"
      />
      <QueryMenuOptionSubmenu
        icon={<ArrowUpDown aria-hidden="true" />}
        items={buildSortSections(event, query)}
        label="Sort by"
      />
      <QueryMenuOptionSubmenu
        icon={<Funnel aria-hidden="true" />}
        items={buildFilterSections(event, query)}
        label="Filter by"
      />
    </div>
  );
}
