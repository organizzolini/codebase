import { use } from "react";

import { usePill } from "../../../../../hooks/controls/use-pill/use-pill";
import { useEventGroups } from "../../../../../hooks/query-data/use-event-groups/use-event-groups";
import { Pill } from "../../../../controls/pill/pill";
import { CellGroupOrderingContext } from "../../../../querying/query-bar/components/query-data/components/data-groups/calendar-groups.constants";

import { CalendarBlockSpans } from "./components/calendar-block-spans/calendar-block-spans";

import type { EventGroupLevelInput } from "../../../../../graphql/generated/operations";
import type { EventGroupNode } from "../../../../querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { CalendarGroupReference } from "../../../../querying/query-bar/components/query-data/components/data-groups/calendar-groups.types";
import type { CalendarEventRecord } from "../../../../querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * A group's block of the hour grid and the events behind it.
 */
export interface EventGroupCalendarBlockProperties {
  className?: string;
  /**
   * Lists the events, or their subgroups, beneath the pill; the pill alone when closed.
   */
  expanded: boolean;
  group: CalendarGroupReference;
  groupColors?: ReadonlyMap<string, string> | undefined;
  grouping?: readonly EventGroupLevelInput[] | undefined;
  members: readonly CalendarEventRecord[];
  timeZone: string;
}

// 🧩 Component

/**
 * Draws a group's events that run together: its pill and, open, a card per event or subgroup.
 */
export function EventGroupCalendarBlock(
  properties: Readonly<EventGroupCalendarBlockProperties>,
): ReactNode {
  const {
    className,
    expanded,
    group,
    groupColors,
    grouping,
    members,
    timeZone,
  } = properties;

  // 🪝 Hooks
  const { buildCalendarGroups } = useEventGroups();
  const { getGroupPillProperties } = usePill();
  const ordering = use(CellGroupOrderingContext);
  // Read here, not inside a memo callback, which would add a frame to every stack beneath.
  const tree = expanded
    ? buildCalendarGroups(members, grouping ?? [], {
        colors: groupColors,
        ...ordering,
      })
    : [];
  let nested: readonly EventGroupNode[] = [];

  // A loop rather than `find` keeps the call stack shallow.
  for (const candidate of tree) {
    if (candidate.key === group.key) {
      nested = candidate.children;
    }
  }

  // 🏗 Setup
  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns
  // The box of the event carries the group's color; the pill is bare inside it.
  if (!expanded) {
    return (
      <span
        className={`@container block h-full w-full ${className ?? ""}`}
        data-testid="event-group-calendar-block"
      >
        <span
          className="sticky top-0 block"
          data-testid="calendar-group-block-label"
        >
          <Pill
            {...getGroupPillProperties(group, {
              bare: true,
              className: "h-6!",
              count: members.length,
              expanded: false,
            })}
          />
        </span>
      </span>
    );
  }

  // 🎨 Markup
  return (
    <span
      className={`@container flex h-full w-full min-w-0 flex-col gap-1 ${className ?? ""}`}
      data-testid="event-group-calendar-block"
    >
      <span
        className="bg-background/70 sticky top-0 z-10 block shrink-0 rounded-md"
        data-testid="calendar-group-block-label"
      >
        <Pill
          {...getGroupPillProperties(group, {
            bare: true,
            className: "h-6!",
            count: members.length,
            expanded: true,
          })}
        />
      </span>
      <span
        className="relative block min-h-0 min-w-0 flex-1"
        data-testid="calendar-group-block-body"
        // A click on a card opens or closes that card, never the whole block.
        onClick={(event) => {
          event.stopPropagation();
        }}
        role="presentation"
      >
        <CalendarBlockSpans
          groups={nested}
          members={members}
          timeZone={timeZone}
        />
      </span>
    </span>
  );
}
