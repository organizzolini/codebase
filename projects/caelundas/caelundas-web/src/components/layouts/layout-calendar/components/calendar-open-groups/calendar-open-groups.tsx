import { use } from "react";

import { EventGroupCalendar } from "../../../../event-groups/event-group-calendar/event-group-calendar";
import { isOpenAt } from "../../../../querying/query-bar/components/query-data/components/data-search/open-places.utilities";
import { CalendarGroupsContext } from "../../layout-calendar.constants";
import { CalendarGroupList } from "../calendar-group-list/calendar-group-list";

import type { EventGroupNode } from "../../../../querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * A day's groups, which open in place as cards holding their events.
 */
export interface CalendarOpenGroupsProperties {
  className?: string;
  /**
   * The groups to draw; an open one nests its own children as cards.
   */
  groups: readonly EventGroupNode[];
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
 * Draws a day's groups as pills; an open one, by its place's own state, is a tinted card holding its events or subgroups.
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

  for (const group of groups) {
    cards.push({ group, isOpen: isOpenAt(expanded, place, group.id) });
  }

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={`${listClassName} flex min-w-0 flex-wrap gap-1 ${className ?? ""}`}
      data-testid="calendar-open-groups"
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
          {group.children.length > 0 ? (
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
              className="mt-0"
              events={group.events}
              showRange={showRange}
              showTime={showTime}
              timeZone={timeZone}
            />
          )}
        </EventGroupCalendar>
      ))}
    </div>
  );
}
