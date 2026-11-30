import { use } from "react";

import { CalendarGroupChip } from "../../../calendar-group-chip/calendar-group-chip";
import { CalendarGroupList } from "../../../calendar-group-chip/components/calendar-group-list/calendar-group-list";
import { CalendarOpenGroups } from "../../../calendar-group-chip/components/calendar-open-groups/calendar-open-groups";
import { getSubGroups } from "../../../calendar-group-chip/components/calendar-open-groups/calendar-open-groups.utilities";
import { CalendarGroupSortContext } from "../../../calendar-groups/calendar-groups.constants";
import { groupCalendarEvents } from "../../../calendar-groups/calendar-groups.utilities";
import { formatCalendarDate } from "../../../calendar-window/calendar-window.utilities";

import type { EventGrouping } from "../../../../../../calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { SubGroups } from "../../../calendar-group-chip/components/calendar-open-groups/calendar-open-groups.types";
import type { CalendarGroupReference } from "../../../calendar-groups/calendar-groups.types";
import type { CalendarEventRecord } from "../../../calendar-loader/calendar-records.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * A group's block of the hour grid and the events behind it.
 */
export interface CalendarGroupBlockProperties {
  /**
   * Lists the events, or their subgroups, beneath the chip; the chip alone when closed.
   */
  expanded: boolean;
  group: CalendarGroupReference;
  groupColors?: ReadonlyMap<string, string> | undefined;
  grouping?: EventGrouping | undefined;
  members: readonly CalendarEventRecord[];
  timeZone: string;
}

// 🧩 Component

/**
 * Draws a block of one group's events that run together: its chip, and open, a card for each event with its times or each subgroup.
 */
export function CalendarGroupBlock(
  properties: Readonly<CalendarGroupBlockProperties>,
): ReactNode {
  const { expanded, group, groupColors, grouping, members, timeZone } =
    properties;

  // 🪝 Hooks
  const sort = use(CalendarGroupSortContext);
  // Read here, not inside a memo callback, which would add a frame to every stack beneath.
  const [whole] = expanded
    ? groupCalendarEvents(members, {
        colors: groupColors,
        grouping: grouping ?? [],
        ...sort,
      })
    : [];
  const nested: SubGroups =
    whole === undefined
      ? { groups: [], level: 0 }
      : getSubGroups(whole, { colors: groupColors, grouping, level: 0, sort });

  // 🏗 Setup
  const [first] = members;
  const day =
    first === undefined ? "" : formatCalendarDate(first.start, timeZone);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns
  // The box of the event carries the group's color; the chip is bare inside it.
  if (!expanded) {
    return (
      <span className="@container block h-full w-full">
        <CalendarGroupChip
          className="h-6!"
          count={members.length}
          expanded={false}
          group={group}
          bare
        />
      </span>
    );
  }

  // 🎨 Markup
  return (
    <span className="@container flex h-full w-full min-w-0 flex-col gap-1">
      <CalendarGroupChip
        className="h-6! shrink-0"
        count={members.length}
        group={group}
        bare
        expanded
      />
      <span
        className="block min-h-0 min-w-0 flex-1 overflow-y-auto"
        data-testid="calendar-group-block-body"
        // A click on a card opens or closes that card, never the whole block.
        onClick={(event) => {
          event.stopPropagation();
        }}
        role="presentation"
      >
        {nested.groups.length > 0 ? (
          <CalendarOpenGroups
            day={day}
            groupColors={groupColors}
            grouping={grouping}
            groups={nested.groups}
            level={nested.level}
            timeZone={timeZone}
            allOpen
            showRange
          />
        ) : (
          <CalendarGroupList
            cap={Number.POSITIVE_INFINITY}
            className="mt-0"
            day={day}
            events={members}
            timeZone={timeZone}
            showRange
          />
        )}
      </span>
    </span>
  );
}
