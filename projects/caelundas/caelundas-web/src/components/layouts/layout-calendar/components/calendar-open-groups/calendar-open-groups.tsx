import { useState } from "react";

import { useOpenGroups } from "../../../../../hooks/events/use-open-groups/use-open-groups";
import { EventGroupCalendar } from "../../../../event-groups/event-group-calendar/event-group-calendar";
import { CalendarGroupList } from "../calendar-group-list/calendar-group-list";

import type { EventGroupNode } from "../../../../querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * A day's groups, which open in place as cards holding their events.
 */
export interface CalendarOpenGroupsProperties {
  /**
   * Opens every group to start with, each still closing from its header.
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
   * The id of a group that starts open though the rest start closed, each opening one level.
   */
  initialOpen?: string | undefined;
  /**
   * Told the id of a group whose header is pressed, as it opens or closes.
   */
  onGroupToggle?: ((id: string) => void) | undefined;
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
 * Draws a day's groups as pills; an open one is a tinted card, its header the pill, its events or subgroups nested beneath.
 */
export function CalendarOpenGroups(
  properties: Readonly<CalendarOpenGroupsProperties>,
): ReactNode {
  const {
    allOpen = false,
    className,
    day,
    groups,
    initialOpen,
    onGroupToggle,
    showRange = false,
    showTime = true,
    timeZone,
  } = properties;

  // 🪝 Hooks
  const { getInitialOpen, toggleOpen } = useOpenGroups();
  const [toggled, setToggled] = useState<ReadonlySet<string>>(() =>
    getInitialOpen(initialOpen),
  );

  // 🏗 Setup
  // A loop rather than a mapping callback keeps the call stack shallow.
  const cards: { group: EventGroupNode; isOpen: boolean }[] = [];

  for (const group of groups) {
    cards.push({ group, isOpen: allOpen !== toggled.has(group.id) });
  }

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={`@container flex min-w-0 flex-wrap gap-1 ${className ?? ""}`}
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
              setToggled((previous) => toggleOpen(previous, group.id));
              onGroupToggle?.(group.id);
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
