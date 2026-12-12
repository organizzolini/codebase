import { ArrowUpDown, Funnel, ListTree } from "lucide-react";

import { ContextMenuContent } from "@codebase/presentation";

import { QueryMenuOptionSubmenu } from "../../../timeline/components/timeline-bar-menu/components/event-query-items/components/query-menu-option-submenu/query-menu-option-submenu";
import { useEventQueryFilter } from "../../../timeline/components/timeline-bar-menu/components/event-query-items/hooks/use-event-query-filter/use-event-query-filter";
import { useEventQueryGroup } from "../../../timeline/components/timeline-bar-menu/components/event-query-items/hooks/use-event-query-group/use-event-query-group";
import { useEventQuerySort } from "../../../timeline/components/timeline-bar-menu/components/event-query-items/hooks/use-event-query-sort/use-event-query-sort";
import { useMenuClick } from "../../../timeline/components/timeline-bar-menu/components/event-query-items/hooks/use-menu-click/use-menu-click";

import type { CalendarEventRecord } from "../../../calendar-loader/calendar-records.types";
import type { EventQueryValue } from "../../event-menu.types";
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
    <ContextMenuContent
      className={className}
      data-testid="event-query-content"
      onClick={stopMenuClick}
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
    </ContextMenuContent>
  );
}
