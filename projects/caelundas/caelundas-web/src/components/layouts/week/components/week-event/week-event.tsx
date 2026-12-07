import { useWeekEdges } from "../../../../../hooks/layout/use-week-edges/use-week-edges";
import { EventChip } from "../../../../controls/chip/components/event-chip/event-chip";
import { CalendarEventTooltip } from "../../../../events/calendar-event-tooltip/calendar-event-tooltip";
import { EventQueryMenu } from "../../../../events/event-query-menu/event-query-menu";
import { CalendarGroupBlock } from "../calendar-group-block/calendar-group-block";

import type { CalendarGroupReference } from "../../../../calendar/events-calendar/components/calendar-groups/calendar-groups.types";
import type { CalendarEventRecord } from "../../../../calendar/events-calendar/components/calendar-loader/calendar-records.types";
import type { EventGrouping } from "../../../../querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * An hour-view event, and what stands behind it as a group block.
 */
export interface WeekEventProperties {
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
export function WeekEvent(
  properties: Readonly<WeekEventProperties>,
): ReactNode {
  const {
    className,
    description,
    eventId,
    expanded,
    group,
    groupColors,
    grouping,
    members = [],
    record,
    timeZone = "UTC",
  } = properties;

  // 🪝 Hooks
  const { isEdgeId } = useWeekEdges();

  // 🏗 Setup
  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (group !== undefined) {
    return (
      <CalendarGroupBlock
        expanded={expanded}
        group={group}
        groupColors={groupColors}
        grouping={grouping}
        members={members}
        timeZone={timeZone}
      />
    );
  }

  // 🎨 Markup
  // A block's clipped side is squared off by the surface classes, which read this marker.
  return (
    <EventQueryMenu
      event={record}
      triggerClassName="relative block h-full w-full min-w-0"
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
          <EventChip
            description={description}
            event={record}
            plain
          />
        </span>
        {/* The hover card's trigger covers the whole block, not only the label. */}
        <CalendarEventTooltip
          className="absolute inset-0"
          event={record}
        >
          <span className="block size-full" />
        </CalendarEventTooltip>
      </span>
    </EventQueryMenu>
  );
}
