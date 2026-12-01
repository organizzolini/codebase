import { CalendarEventChip } from "../../../../calendar-events/calendar-event-chip/calendar-event-chip";
import { EventQueryMenu } from "../../../../calendar-events/event-query-menu/event-query-menu";

import { findOnlyMember } from "./calendar-grid.utilities";
import { isEdgeId } from "./components/calendar-edges/calendar-edges.utilities";
import { CalendarGroupBlock } from "./components/calendar-group-block/calendar-group-block";

import type { EventGrouping } from "../../../../calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { CalendarGroupReference } from "../calendar-groups/calendar-groups.types";
import type { CalendarEventRecord } from "../calendar-loader/calendar-records.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * An hour-view event, and what stands behind it as a group block.
 */
export interface CalendarGridEventProperties {
  className?: string;
  description: string | undefined;
  eventId: string;
  expanded: boolean;
  /**
   * The group a cluster is of; none for an event of its own.
   */
  group: CalendarGroupReference | undefined;
  groupColors?: ReadonlyMap<string, string> | undefined;
  grouping?: EventGrouping | undefined;
  /**
   * The events a group block stands for; none for an event of its own.
   */
  members?: readonly CalendarEventRecord[] | undefined;
  record: CalendarEventRecord;
  timeZone?: string;
}

// 🧩 Component

/**
 * Draws an hour-view event: a group block as its chip and, open, its events, else its chip, marked when a long event's block.
 */
export function CalendarGridEvent(
  properties: Readonly<CalendarGridEventProperties>,
): ReactNode {
  const {
    className,
    description,
    eventId,
    expanded,
    group,
    groupColors,
    grouping,
    members,
    record,
    timeZone = "UTC",
  } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  // A block holding one event is that event, drawn with no wrapper.
  const shown = findOnlyMember(group, members);
  const event = shown ?? record;

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (group !== undefined && shown === undefined) {
    return (
      <CalendarGroupBlock
        expanded={expanded}
        group={group}
        groupColors={groupColors}
        grouping={grouping}
        members={members ?? []}
        timeZone={timeZone}
      />
    );
  }

  // 🎨 Markup
  // A block's clipped side is squared off by the surface classes, which read this marker.
  return (
    <EventQueryMenu
      event={event}
      triggerClassName="block h-full w-full min-w-0"
    >
      <span
        className={className ?? "block h-full w-full min-w-0"}
        data-edge={isEdgeId(eventId) ? eventId.split(":")[1] : undefined}
        data-testid="calendar-grid-event"
      >
        {/* The label stays at the top of the visible part of a tall block, until the block's end pushes it out. */}
        <span
          className="sticky top-0 flex h-(--ec-event-min-h,2.25rem) items-center"
          data-testid="calendar-grid-event-label"
        >
          <CalendarEventChip
            description={description}
            event={event}
          />
        </span>
      </span>
    </EventQueryMenu>
  );
}
