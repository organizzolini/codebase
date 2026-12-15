import { usePill } from "../../../../../../../hooks/controls/use-pill/use-pill";
import { useNameTint } from "../../../../../../../hooks/events/use-name-tint/use-name-tint";
import { NAME_TINT_PERCENT } from "../../../../../../../hooks/events/use-name-tint/use-name-tint.constants";
import { useEventOutline } from "../../../../../../../hooks/events/use-open-groups/hooks/use-event-outline/use-event-outline";
import { useGroupBlock } from "../../../../../../../hooks/layout-calendar/use-group-block/use-group-block";
import { Pill } from "../../../../../../controls/pill/pill";
import { EventCalendar } from "../../../../../../events/event-calendar/event-calendar";
import {
  CARD_MINIMUM_MINUTES,
  GROUP_MINIMUM_MINUTES,
} from "../../../../event-group-calendar.constants";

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
  timeZone: string;
}

// 🧩 Component

/**
 * Draws events as a time grid: cards at their start and length, in lanes where they overlap.
 */
export function CalendarBlockSpans(
  properties: Readonly<CalendarBlockSpansProperties>,
): ReactNode {
  const { groups, members, timeZone } = properties;

  // 🪝 Hooks
  const { getEventOutline } = useEventOutline();
  const { getNameTint } = useNameTint();
  const { getSpansOf, getSpanStyle, placeSpans } = useGroupBlock();
  const { getGroupPillProperties } = usePill();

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
        <div
          key={placed.item.group.id}
          className="@container absolute flex min-w-0 flex-col gap-1 overflow-hidden rounded-md border p-1"
          data-testid="calendar-block-group"
          style={{
            ...getSpanStyle(placed, groupLayout.minutes),
            ...getNameTint(placed.item.group.color ?? null, NAME_TINT_PERCENT),
            ...getEventOutline(),
          }}
        >
          <Pill
            {...getGroupPillProperties(placed.item.group, {
              bare: true,
              className: "h-6! shrink-0",
              count: placed.item.group.events.length,
            })}
          />
          <div className="relative min-h-0 flex-1">
            <CalendarBlockSpans
              groups={placed.item.group.children}
              members={placed.item.group.events}
              timeZone={timeZone}
            />
          </div>
        </div>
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
