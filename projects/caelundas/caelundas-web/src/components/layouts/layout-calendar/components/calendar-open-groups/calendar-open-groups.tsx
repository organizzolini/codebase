import { use } from "react";

import { EventGroupCalendar } from "../../../../event-groups/event-group-calendar/event-group-calendar";
import { CalendarGroupsContext } from "../../layout-calendar.constants";
import { CalendarGroupList } from "../calendar-group-list/calendar-group-list";

import type { EventGroupNode } from "../../../../querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * A day's groups, which open in place as cards holding their events.
 */
export interface CalendarOpenGroupsProperties {
  /**
   * Whether every group is drawn open, as a band in its expanded state does; only the open ones are when absent.
   */
  allOpen?: boolean;
  className?: string;
  /**
   * The day as `YYYY-MM-DD` in the data's zone.
   */
  day: string;
  /**
   * The groups to draw; an open one nests its own children as cards.
   */
  groups: readonly EventGroupNode[];
  /**
   * Whether the list sits inside an open card.
   */
  nested?: boolean;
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
 * Draws a day's groups as pills; an open one, by the layout's shared state, is a tinted card holding its events or subgroups.
 */
export function CalendarOpenGroups(
  properties: Readonly<CalendarOpenGroupsProperties>,
): ReactNode {
  const {
    allOpen = false,
    className,
    day,
    groups,
    nested,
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
    cards.push({ group, isOpen: allOpen || expanded.has(group.id) });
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
              toggle(group.id);
            },
            variant: "card",
          }}
        >
          {group.children.length > 0 ? (
            <CalendarOpenGroups
              allOpen={allOpen}
              day={day}
              groups={group.children}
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
