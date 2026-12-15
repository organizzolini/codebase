import { use } from "react";

import { CalendarGroupsContext } from "../../../../layouts/layout-calendar/layout-calendar.constants";
import { toKeyedGroups } from "../../../../querying/query-bar/components/group-strip/components/event-group-tree/event-group-tree.utilities";
import { toBlockPlace } from "../../../../querying/query-bar/components/query-data/components/data-search/open-places.utilities";
import { EventGroupCalendarCard } from "../event-group-calendar-card/event-group-calendar-card";

import { CalendarBlockSpans } from "./components/calendar-block-spans/calendar-block-spans";

import type { EventGroupLevelInput } from "../../../../../graphql/generated/operations";
import type {
  EventGroupField,
  EventGroupNode,
} from "../../../../querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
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
  /**
   * The tag roots and derived fields the grouping names, which name the subgroups.
   */
  fields: readonly EventGroupField[];
  group: CalendarGroupReference;
  groupColors?: ReadonlyMap<string, string> | undefined;
  grouping?: readonly EventGroupLevelInput[] | undefined;
  members: readonly CalendarEventRecord[];
  timeZone: string;
}

// 🧩 Component

/**
 * Draws a group's events that run together as the group's card: its pill and, open, a card per event or subgroup.
 */
export function EventGroupCalendarBlock(
  properties: Readonly<EventGroupCalendarBlockProperties>,
): ReactNode {
  const {
    className,
    expanded,
    fields,
    group,
    groupColors,
    grouping,
    members,
    timeZone,
  } = properties;

  // 🪝 Hooks
  const { toggle } = use(CalendarGroupsContext);
  // Read here, not inside a memo callback, which would add a frame to every stack beneath.
  const tree = expanded
    ? toKeyedGroups(members, {
        colorOf: undefined,
        colors: groupColors,
        fields,
        grouping: grouping ?? [],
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
  const place = toBlockPlace(members);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={`h-full w-full bg-inherit ${className ?? ""}`}
      data-group-block={expanded ? "open" : "closed"}
      data-testid="event-group-calendar-block"
    >
      <EventGroupCalendarCard
        box="block"
        group={{ ...group, count: members.length }}
        isOpen={expanded}
        nested={false}
        onToggle={() => {
          toggle(place, group.id);
        }}
      >
        <div
          className="relative min-h-0 min-w-0 flex-1"
          data-testid="calendar-group-block-body"
          // A press on a card opens or closes that card, never the whole block.
          onClick={(event) => {
            event.stopPropagation();
          }}
          role="presentation"
        >
          <CalendarBlockSpans
            groups={nested}
            members={members}
            place={place}
            timeZone={timeZone}
          />
        </div>
      </EventGroupCalendarCard>
    </div>
  );
}
