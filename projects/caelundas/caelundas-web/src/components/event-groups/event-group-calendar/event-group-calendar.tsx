import { EventGroupCalendarBlock } from "./components/event-group-calendar-block/event-group-calendar-block";
import { EventGroupCalendarCard } from "./components/event-group-calendar-card/event-group-calendar-card";

import type { EventGroupCalendarDrawing } from "./event-group-calendar.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * A group of the calendar, and how it is drawn.
 */
export interface EventGroupCalendarProperties {
  /**
   * What an open card holds: its events or its subgroups.
   */
  children?: ReactNode;
  className?: string;
  drawing: EventGroupCalendarDrawing;
}

// 🧩 Component

/**
 * Draws a group in the calendar layout: a hour-grid block of its events that run together, or a pill that opens into a card.
 */
export function EventGroupCalendar(
  properties: Readonly<EventGroupCalendarProperties>,
): ReactNode {
  const { children, className, drawing } = properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="event-group-calendar"
      style={{ backgroundColor: "inherit", display: "contents" }}
    >
      {drawing.variant === "card" ? (
        <EventGroupCalendarCard
          group={drawing.group}
          isOpen={drawing.isOpen}
          nested={drawing.nested}
          onToggle={drawing.onToggle}
        >
          {children}
        </EventGroupCalendarCard>
      ) : (
        <EventGroupCalendarBlock
          expanded={drawing.expanded}
          fields={drawing.fields}
          group={drawing.group}
          groupColors={drawing.groupColors}
          grouping={drawing.grouping}
          members={drawing.members}
          timeZone={drawing.timeZone}
        />
      )}
    </div>
  );
}
