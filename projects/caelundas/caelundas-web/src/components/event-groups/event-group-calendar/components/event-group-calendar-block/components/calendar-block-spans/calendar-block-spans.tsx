import { use } from "react";

import { useGroupBlock } from "../../../../../../../hooks/layout-calendar/use-group-block/use-group-block";
import { EventCalendar } from "../../../../../../events/event-calendar/event-calendar";
import { CalendarGroupsContext } from "../../../../../../layouts/layout-calendar/layout-calendar.constants";
import { isOpenAt } from "../../../../../../querying/query-bar/components/query-data/components/data-search/open-places.utilities";
import {
  CARD_MINIMUM_MINUTES,
  GROUP_MINIMUM_MINUTES,
} from "../../../../event-group-calendar.constants";
import { EventGroupCalendarCard } from "../../../event-group-calendar-card/event-group-calendar-card";

import type { EventGroupNode } from "../../../../../../querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { CalendarEventRecord } from "../../../../../../querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { ReactNode } from "react";

// 🔖 Type

/** A block's contents at one level: events, or subgroups. */
export interface CalendarBlockSpansProperties {
  /**
   * The subgroups of this level, drawn instead of the events when there are some.
   */
  groups: readonly EventGroupNode[];
  members: readonly CalendarEventRecord[];
  /**
   * Where the subgroups open on their own, as `toPlace` names it.
   */
  place: string;
  timeZone: string;
}

// 🧩 Component

/**
 * Draws events or subgroups as a time grid: cards at their start and length, in lanes where they overlap, each subgroup's opening in place.
 */
export function CalendarBlockSpans(
  properties: Readonly<CalendarBlockSpansProperties>,
): ReactNode {
  const { groups, members, place, timeZone } = properties;

  // 🪝 Hooks
  const { expanded, toggle } = use(CalendarGroupsContext);
  const { getSpansOf, getSpanStyle, placeSpans } = useGroupBlock();

  // 🏗 Setup
  const groupLayout = placeSpans(getSpansOf(groups), GROUP_MINIMUM_MINUTES);
  const eventLayout = placeSpans(
    groups.length > 0 ? [] : members,
    CARD_MINIMUM_MINUTES,
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className="relative h-full w-full min-w-0"
      data-testid="calendar-block-spans"
    >
      {groupLayout.placed.map((placed) => (
        <EventGroupCalendarCard
          key={placed.item.group.id}
          box="span"
          group={placed.item.group}
          isOpen={isOpenAt(expanded, place, placed.item.group.id)}
          onToggle={() => {
            toggle(place, placed.item.group.id);
          }}
          style={getSpanStyle(placed, groupLayout.minutes)}
          nested
        >
          <div className="relative min-h-0 flex-1">
            <CalendarBlockSpans
              groups={placed.item.group.children}
              members={placed.item.group.events}
              place={place}
              timeZone={timeZone}
            />
          </div>
        </EventGroupCalendarCard>
      ))}
      {eventLayout.placed.map((placed) => (
        <EventCalendar
          key={placed.item.id}
          drawing={{
            style: getSpanStyle(placed, eventLayout.minutes),
            timeZone,
            variant: "block",
          }}
          event={placed.item}
        />
      ))}
    </div>
  );
}
