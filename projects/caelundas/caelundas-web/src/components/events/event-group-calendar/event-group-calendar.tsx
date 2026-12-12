import { EventGroupCalendarBlock } from "./components/event-group-calendar-block/event-group-calendar-block";
import { EventGroupCalendarCard } from "./components/event-group-calendar-card/event-group-calendar-card";

import type { EventGroupLevelInput } from "../../../graphql/generated/operations";
import type {
  CalendarEventGroup,
  CalendarGroupReference,
} from "../../querying/query-bar/components/query-data/components/data-groups/calendar-groups.types";
import type { CalendarEventRecord } from "../../querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * A group of the calendar, and how it is drawn: as a block of the hour grid, or a card that opens in place.
 */
export interface EventGroupCalendarProperties {
  /**
   * What an open card holds: its events or its subgroups.
   */
  children?: ReactNode;
  className?: string;
  /**
   * Whether a block lists its events beneath its pill.
   */
  expanded?: boolean;
  /**
   * The group; a card needs its events and color too.
   */
  group: CalendarEventGroup | CalendarGroupReference;
  groupColors?: ReadonlyMap<string, string> | undefined;
  grouping?: readonly EventGroupLevelInput[] | undefined;
  isOpen?: boolean;
  /**
   * The events a block merges.
   */
  members?: readonly CalendarEventRecord[];
  /**
   * Whether a card sits inside another group's, which outlines it in its color.
   */
  nested?: boolean;
  onToggle?: () => void;
  timeZone?: string;
  variant: "block" | "card";
}

// 🧩 Component

/**
 * Draws a group in the calendar layout: a hour-grid block of its events that run together, or a pill that opens into a card.
 */
export function EventGroupCalendar(
  properties: Readonly<EventGroupCalendarProperties>,
): ReactNode {
  const {
    children,
    className,
    expanded,
    group,
    groupColors,
    grouping,
    isOpen,
    members = [],
    nested,
    onToggle,
    timeZone = "UTC",
    variant,
  } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  const isCard = variant === "card" && "events" in group;

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="event-group-calendar"
      style={{ display: "contents" }}
    >
      {isCard ? (
        <EventGroupCalendarCard
          group={group}
          isOpen={isOpen === true}
          nested={nested === true}
          onToggle={onToggle ?? (() => {})}
        >
          {children}
        </EventGroupCalendarCard>
      ) : (
        <EventGroupCalendarBlock
          expanded={expanded === true}
          group={group}
          groupColors={groupColors}
          grouping={grouping}
          members={members}
          timeZone={timeZone}
        />
      )}
    </div>
  );
}
