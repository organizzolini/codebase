import { use } from "react";

import { useChip } from "../../../../../hooks/controls/use-chip/use-chip";
import { CellGroupOrderingContext } from "../../../../calendar/events-calendar/components/calendar-groups/calendar-groups.constants";
import { getEventOutline } from "../../../../calendar/events-calendar/components/calendar-groups/components/calendar-group-list/calendar-group-list.utilities";
import { getSubGroups } from "../../../../calendar/events-calendar/components/calendar-groups/components/calendar-open-groups/calendar-open-groups.utilities";
import { Chip } from "../../../../controls/chip/chip";
import { NAME_TINT_PERCENT } from "../../../table/components/table-name-cell/table-name-cell.constants";
import { getNameTint } from "../../../table/components/table-name-cell/table-name-cell.utilities";

import { CalendarBlockEvent } from "./calendar-block-event";
import {
  CARD_MINIMUM_MINUTES,
  GROUP_MINIMUM_MINUTES,
} from "./calendar-group-block.constants";
import {
  getSpansOf,
  getSpanStyle,
  placeSpans,
} from "./calendar-group-block.utilities";

import type { CalendarEventGroup } from "../../../../calendar/events-calendar/components/calendar-groups/calendar-groups.types";
import type { CalendarEventRecord } from "../../../../calendar/events-calendar/components/calendar-loader/calendar-records.types";
import type { EventGrouping } from "../../../../querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { ReactNode } from "react";

// 🔖 Type

/** A block's contents at one level: events, or subgroups. */
export interface CalendarBlockSpansProperties {
  groupColors?: ReadonlyMap<string, string> | undefined;
  grouping?: EventGrouping | undefined;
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
  const { getGroupChipProperties } = useChip();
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
          <Chip
            {...getGroupChipProperties(placed.item.group, {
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
        <CalendarBlockEvent
          key={placed.item.id}
          event={placed.item}
          style={getSpanStyle(placed, eventLayout.minutes)}
          timeZone={timeZone}
        />
      ))}
    </div>
  );
}
