import { useWeekEdges } from "../../../../../hooks/layout/use-week-edges/use-week-edges";
import { EventPill } from "../../../../controls/pill/components/event-pill/event-pill";
import { EventHoverOverlay } from "../../../../events/event-hover-overlay/event-hover-overlay";
import { EventQueryMenu } from "../../../../events/event-query-menu/event-query-menu";
import { CalendarGroupBlock } from "../calendar-group-block/calendar-group-block";

import type { EventGroupLevelInput } from "../../../../../graphql/generated/operations";
import type { CalendarGroupReference } from "../../../../querying/query-bar/components/query-data/components/data-groups/calendar-groups.types";
import type { CalendarEventRecord } from "../../../../querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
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
  grouping?: readonly EventGroupLevelInput[] | undefined;
  /**
   * The events a group block stands for; none for an event of its own.
   */
  members?: readonly CalendarEventRecord[] | undefined;
  record: CalendarEventRecord;
  timeZone?: string;
}

// 🧩 Component

/**
 * Draws an hour-view event: a group block as its pill and, open, its events, else its pill, marked when a long event's block.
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
          <EventPill
            description={description}
            event={record}
          />
        </span>
        <EventHoverOverlay event={record} />
      </span>
    </EventQueryMenu>
  );
}
