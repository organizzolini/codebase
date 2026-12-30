import { use } from "react";

import { isOpenAt } from "../../../../../calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-query/open-places.utilities";
import { PENDING_GROUP_COUNT } from "../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/hooks/use-group-level-store/calendar-group-tree.constants";
import { LayoutGroupPlaceholder } from "../../../../../layouts-skeleton/components/layout-group-placeholder/layout-group-placeholder";
import { PENDING_GROUPS_CLASS_NAME } from "../../../../../layouts-skeleton/components/layout-group-placeholder/layout-group-placeholder.constants";
import { CalendarGroupsContext } from "../../layout-calendar.constants";
import { EventGroupCalendar } from "../event-group-calendar/event-group-calendar";

import { CalendarGroupList } from "./components/calendar-group-list/calendar-group-list";

import type { EventGroupNode } from "../../../../../query-bar/hooks/use-group-query/event-groups.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * A day's groups, which open in place as cards holding their events.
 */
export interface CalendarOpenGroupsProperties {
  className?: string;
  /**
   * The groups to draw, an open one nesting its children as cards; null while they are still to be read.
   */
  groups: null | readonly EventGroupNode[];
  /**
   * Whether the list sits inside an open card.
   */
  nested?: boolean;
  /**
   * Where the groups open on their own, as `toPlace` names it.
   */
  place: string;
  /**
   * Whether each listed event shows its start and end; its start alone when absent.
   */
  showRange?: boolean;
  /**
   * Whether each listed event starts with its time; it does when absent.
   */
  showTime?: boolean;
  timeZone: string;
}

// 🧩 Component

/**
 * Draws a day's groups as pills, placeholders while unread; an open one, by its place's state, is a tinted card of what it holds.
 */
export function CalendarOpenGroups(
  properties: Readonly<CalendarOpenGroupsProperties>,
): ReactNode {
  const {
    className,
    groups,
    nested,
    place,
    showRange = false,
    showTime = true,
    timeZone,
  } = properties;

  // 🪝 Hooks
  const { expanded, toggle } = use(CalendarGroupsContext);

  // 🏗 Setup
  // A card is as wide as what it holds, so a list in one that measured itself would be too narrow to name its groups.
  const listClassName = nested === true ? "" : "@container";
  // A loop rather than a mapping callback keeps the call stack shallow.
  const cards: { group: EventGroupNode; isOpen: boolean }[] = [];

  for (const group of groups ?? []) {
    cards.push({ group, isOpen: isOpenAt(expanded, place, group.id) });
  }

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (groups === null) {
    return (
      <div
        className={className}
        data-testid="calendar-open-groups"
        style={{ display: "contents" }}
      >
        <LayoutGroupPlaceholder
          className={PENDING_GROUPS_CLASS_NAME}
          count={PENDING_GROUP_COUNT}
          shape="pill"
        />
      </div>
    );
  }

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="calendar-open-groups"
      style={{ display: "contents" }}
    >
      <div
        className={`${listClassName} flex min-w-0 flex-wrap gap-1`}
        data-testid="calendar-open-groups-list"
      >
        {cards.map(({ group, isOpen }) => (
          <EventGroupCalendar
            key={group.id}
            drawing={{
              group,
              isOpen,
              nested: group.level > 0,
              onToggle: () => {
                toggle(place, group.id);
              },
              variant: "card",
            }}
          >
            {group.pending === undefined ? (
              group.children.length > 0 ? (
                <CalendarOpenGroups
                  groups={group.children}
                  place={place}
                  showRange={showRange}
                  showTime={showTime}
                  timeZone={timeZone}
                  nested
                />
              ) : (
                <CalendarGroupList
                  events={group.events}
                  showRange={showRange}
                  showTime={showTime}
                  timeZone={timeZone}
                />
              )
            ) : (
              // Where and as wide as its first child: an event list starts a little lower.
              <LayoutGroupPlaceholder
                className={group.pending.kind === "events" ? "mt-1" : ""}
                count={1}
                shape={group.pending.kind === "events" ? "event" : "group"}
              />
            )}
          </EventGroupCalendar>
        ))}
      </div>
    </div>
  );
}
