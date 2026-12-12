import { use } from "react";

import { useOpenGroups } from "../../../calendar-all-day/components/calendar-open-groups/hooks/use-open-groups/use-open-groups";
import { Pill } from "../../../calendar-all-day/components/pill/pill";
import { CellGroupOrderingContext } from "../../../calendar-all-day/hooks/use-calendar-groups/calendar-groups.constants";
import { useCalendarGroups } from "../../../calendar-all-day/hooks/use-calendar-groups/use-calendar-groups";
import { usePill } from "../../../calendar-all-day/hooks/use-pill/use-pill";

import { CalendarBlockSpans } from "./calendar-block-spans";

import type { EventGroupLevelInput } from "../../../../../../../../graphql/generated/operations";
import type { CalendarEventRecord } from "../../../../../calendar-loader/calendar-records.types";
import type { SubGroups } from "../../../calendar-all-day/components/calendar-open-groups/calendar-open-groups.types";
import type { CalendarGroupReference } from "../../../calendar-all-day/hooks/use-calendar-groups/calendar-groups.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * A group's block of the hour grid and the events behind it.
 */
export interface CalendarGroupBlockProperties {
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
export function CalendarGroupBlock(
  properties: Readonly<CalendarGroupBlockProperties>,
): ReactNode {
  const { expanded, group, groupColors, grouping, members, timeZone } =
    properties;

  // 🪝 Hooks
  const { groupCalendarEvents } = useCalendarGroups();
  const { getSubGroups } = useOpenGroups();
  const { getGroupPillProperties } = usePill();
  const sort = use(CellGroupOrderingContext);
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
  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns
  // The box of the event carries the group's color; the pill is bare inside it.
  if (!expanded) {
    return (
      <span className="@container block h-full w-full">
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
    <span className="@container flex h-full w-full min-w-0 flex-col gap-1">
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
          groupColors={groupColors}
          grouping={grouping}
          groups={nested.groups}
          level={nested.level}
          members={members}
          timeZone={timeZone}
        />
      </span>
    </span>
  );
}
