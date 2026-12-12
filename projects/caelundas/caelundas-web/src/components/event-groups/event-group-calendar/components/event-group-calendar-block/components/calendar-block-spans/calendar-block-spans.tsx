import { use } from "react";

import { usePill } from "../../../../../../../hooks/controls/use-pill/use-pill";
import { useNameTint } from "../../../../../../../hooks/events/use-name-tint/use-name-tint";
import { NAME_TINT_PERCENT } from "../../../../../../../hooks/events/use-name-tint/use-name-tint.constants";
import { useEventOutline } from "../../../../../../../hooks/events/use-open-groups/hooks/use-event-outline/use-event-outline";
import { useOpenGroups } from "../../../../../../../hooks/events/use-open-groups/use-open-groups";
import { useGroupBlock } from "../../../../../../../hooks/layout-calendar/use-group-block/use-group-block";
import { Pill } from "../../../../../../controls/pill/pill";
import { EventCalendar } from "../../../../../../events/event-calendar/event-calendar";
import { CellGroupOrderingContext } from "../../../../../../querying/query-bar/components/query-data/components/data-groups/calendar-groups.constants";
import {
  CARD_MINIMUM_MINUTES,
  GROUP_MINIMUM_MINUTES,
} from "../../../../event-group-calendar.constants";

import type { EventGroupLevelInput } from "../../../../../../../graphql/generated/operations";
import type { CalendarEventGroup } from "../../../../../../querying/query-bar/components/query-data/components/data-groups/calendar-groups.types";
import type { CalendarEventRecord } from "../../../../../../querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { ReactNode } from "react";

// 🔖 Type

/** A block's contents at one level: events, or subgroups. */
export interface CalendarBlockSpansProperties {
  groupColors?: ReadonlyMap<string, string> | undefined;
  grouping?: readonly EventGroupLevelInput[] | undefined;
  /**
   * The subgroups of this level, drawn instead of the events when there are some.
   */
  groups: readonly CalendarEventGroup[];
  level: number;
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
  const { groupColors, grouping, groups, level, members, timeZone } =
    properties;

  // 🪝 Hooks
  const { getEventOutline } = useEventOutline();
  const { getSubGroups } = useOpenGroups();
  const { getNameTint } = useNameTint();
  const { getSpansOf, getSpanStyle, placeSpans } = useGroupBlock();
  const { getGroupPillProperties } = usePill();
  const sort = use(CellGroupOrderingContext);

  // 🏗 Setup
  const groupLayout = placeSpans(getSpansOf(groups), GROUP_MINIMUM_MINUTES);
  const eventLayout = placeSpans(
    groups.length > 0 ? [] : members,
    CARD_MINIMUM_MINUTES,
  );
  // A loop rather than a mapping callback keeps the call stack shallow.
  const cards: { level: number; nested: CalendarEventGroup[] }[] = [];

  for (const { item } of groupLayout.placed) {
    const next = getSubGroups(item.group, {
      colors: groupColors,
      grouping,
      level,
      sort,
    });

    cards.push({ level: next.level, nested: next.groups });
  }

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className="relative h-full w-full min-w-0"
      data-testid="calendar-block-spans"
    >
      {groupLayout.placed.map((placed, index) => (
        <div
          key={placed.item.group.id}
          className="@container absolute flex min-w-0 flex-col overflow-hidden rounded-md border"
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
              groupColors={groupColors}
              grouping={grouping}
              groups={cards[index]?.nested ?? []}
              level={cards[index]?.level ?? level}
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
