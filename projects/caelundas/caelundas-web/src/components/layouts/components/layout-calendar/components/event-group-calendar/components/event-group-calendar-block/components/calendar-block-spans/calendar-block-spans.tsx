import { use } from "react";

import { isOpenAt } from "../../../../../../../../../index-calendar/components/layout-groups-provider/hooks/use-open-query/open-places.utilities";
import { useGroupBlock } from "../../../../../../hooks/use-group-block/use-group-block";
import { CalendarGroupsContext } from "../../../../../../layout-calendar.constants";
import { EventCalendar } from "../../../../../event-calendar/event-calendar";
import {
  BLOCK_SPANS_CLASS_NAME,
  CARD_MINIMUM_MINUTES,
  GROUP_MINIMUM_MINUTES,
} from "../../../../event-group-calendar.constants";
import { EventGroupCalendarCard } from "../../../event-group-calendar-card/event-group-calendar-card";

import type { CalendarEventRecord } from "../../../../../../../../../index-calendar/components/layout-groups-provider/hooks/use-kept-groups/events-api.types";
import type { EventGroupNode } from "../../../../../../../../../query-bar/components/group-strip/hooks/use-group-query/event-groups.types";
import type { ReactNode } from "react";

// 🔖 Type

/** A block's contents at one level: events, or subgroups. */
export interface CalendarBlockSpansProperties {
  className?: string;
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
  const {
    className = BLOCK_SPANS_CLASS_NAME,
    groups,
    members,
    place,
    timeZone,
  } = properties;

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
      className={className}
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
