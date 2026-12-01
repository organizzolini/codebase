import { use } from "react";

import { CalendarEventChip } from "../../../../../../calendar-events/calendar-event-chip/calendar-event-chip";
import { EventQueryMenu } from "../../../../../../calendar-events/event-query-menu/event-query-menu";
import { NAME_TINT_PERCENT } from "../../../../../calendar-table/components/table-name-cell/table-name-cell.constants";
import { getNameTint } from "../../../../../calendar-table/components/table-name-cell/table-name-cell.utilities";
import { formatEventRange } from "../../../calendar-format/calendar-format.utilities";
import { CalendarGroupChip } from "../../../calendar-group-chip/calendar-group-chip";
import { getEventOutline } from "../../../calendar-group-chip/components/calendar-group-list/calendar-group-list.utilities";
import { getSubGroups } from "../../../calendar-group-chip/components/calendar-open-groups/calendar-open-groups.utilities";
import { CalendarGroupSortContext } from "../../../calendar-groups/calendar-groups.constants";

import {
  CARD_MINIMUM_MINUTES,
  GROUP_MINIMUM_MINUTES,
} from "./calendar-group-block.constants";
import {
  getSpansOf,
  getSpanStyle,
  placeSpans,
} from "./calendar-group-block.utilities";

import type { EventGrouping } from "../../../../../../calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { CalendarEventGroup } from "../../../calendar-groups/calendar-groups.types";
import type { CalendarEventRecord } from "../../../calendar-loader/calendar-records.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * What a block holds at one level: events, or the subgroups that split them.
 */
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
 * Draws events as a time grid does: each card at its own start and as tall as it runs, side by side in lanes where they overlap; subgroups nest as cards spanning their events.
 */
export function CalendarBlockSpans(
  properties: Readonly<CalendarBlockSpansProperties>,
): ReactNode {
  const { groupColors, grouping, groups, level, members, timeZone } =
    properties;

  // 🪝 Hooks
  const sort = use(CalendarGroupSortContext);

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
          className="absolute flex min-w-0 flex-col overflow-hidden rounded-md border"
          data-testid="calendar-block-group"
          style={{
            ...getSpanStyle(placed, groupLayout.minutes),
            ...getNameTint(placed.item.group.color ?? null, NAME_TINT_PERCENT),
            ...getEventOutline(placed.item.group.color ?? null),
          }}
        >
          <CalendarGroupChip
            className="h-6! shrink-0"
            count={placed.item.group.events.length}
            group={placed.item.group}
            bare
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
        <EventQueryMenu
          key={placed.item.id}
          event={placed.item}
        >
          <div
            className="bg-background @container absolute min-w-0 overflow-hidden rounded-md border text-xs"
            data-testid="calendar-block-event"
            style={{
              ...getSpanStyle(placed, eventLayout.minutes),
              ...getNameTint(placed.item.color, NAME_TINT_PERCENT),
              ...getEventOutline(placed.item.color),
            }}
            title={`${formatEventRange(placed.item, timeZone)} ${placed.item.name}`}
          >
            <div className="flex h-6 min-w-0 items-center gap-1 px-1">
              <span className="text-muted-foreground shrink-0 whitespace-nowrap tabular-nums @max-[9rem]:hidden">
                {formatEventRange(placed.item, timeZone)}
              </span>
              <span className="block min-w-0 overflow-hidden">
                <CalendarEventChip event={placed.item} />
              </span>
            </div>
          </div>
        </EventQueryMenu>
      ))}
    </div>
  );
}
