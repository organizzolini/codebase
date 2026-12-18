import { use, useRef as useReference } from "react";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@codebase/presentation";

import { Pill } from "../../../../../event-row/components/tag-pills/components/pill/pill";
import { usePill } from "../../../../../event-row/components/tag-pills/hooks/use-pill/use-pill";
import { CalendarGroupsContext } from "../../../../layout-calendar.constants";
import { ALL_DAY_ICONS_CLASS_NAME } from "../../calendar-all-day.constants";
import { useAllDay } from "../../hooks/use-all-day/use-all-day";
import { CalendarOpenGroups } from "../calendar-open-groups/calendar-open-groups";

import { useLayoutCalendarFittingCount } from "./hooks/use-layout-calendar-fitting-count/use-layout-calendar-fitting-count";

import type { EventGroupNode } from "../../../../../../../query-bar/components/group-strip/hooks/use-group-query/event-groups.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * One day's groups as the slim row of icons and counts.
 */
export interface CalendarAllDayIconsProperties {
  className?: string;
  groups: readonly EventGroupNode[];
  /**
   * Where the groups open on their own, as `toPlace` names it.
   */
  place: string;
  timeZone: string;
}

// 🧩 Component

/**
 * Draws a day's groups as icon pills that fit, plus a "+N" popover for the rest.
 */
export function CalendarAllDayIcons(
  properties: Readonly<CalendarAllDayIconsProperties>,
): ReactNode {
  const {
    className = ALL_DAY_ICONS_CLASS_NAME,
    groups,
    place,
    timeZone,
  } = properties;

  // 🪝 Hooks
  const { partitionGroups } = useAllDay();
  const { getGroupPillProperties } = usePill();
  const row = useReference<HTMLDivElement>(null);
  const { expanded, toggle } = use(CalendarGroupsContext);

  // 🏗 Setup
  const { closed, opened } = partitionGroups(groups, expanded, place);
  const { count: fitting } = useLayoutCalendarFittingCount(row, closed.length);
  const hidden = closed.slice(fitting);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="calendar-all-day-icons"
    >
      {closed.length > 0 ? (
        <div
          ref={row}
          className="relative flex min-w-0 gap-1 overflow-hidden"
        >
          {closed.map((group, index) => (
            <span
              key={group.id}
              aria-hidden={index < fitting ? undefined : true}
              className={
                index < fitting
                  ? "shrink-0"
                  : "pointer-events-none invisible absolute"
              }
              data-fit-item=""
              inert={index < fitting ? undefined : true}
            >
              <Pill
                {...getGroupPillProperties(group, {
                  className: "h-6 shrink-0",
                  color: group.color,
                  count: group.count,
                  dense: true,
                  onToggle: () => {
                    toggle(place, group.id);
                  },
                })}
              />
            </span>
          ))}
          {hidden.length > 0 ? (
            <Popover>
              <PopoverTrigger
                render={
                  <button
                    className="bg-muted text-foreground h-6 shrink-0 cursor-pointer rounded-md border px-2 text-xs tabular-nums"
                    data-testid="calendar-all-day-more"
                    type="button"
                  />
                }
              >
                +{hidden.length}
              </PopoverTrigger>
              <PopoverContent
                align="start"
                className="flex w-auto max-w-64 flex-col gap-1"
              >
                {hidden.map((group) => (
                  <Pill
                    key={group.id}
                    {...getGroupPillProperties(group, {
                      color: group.color,
                      count: group.count,
                      onToggle: () => {
                        toggle(place, group.id);
                      },
                    })}
                  />
                ))}
              </PopoverContent>
            </Popover>
          ) : null}
        </div>
      ) : null}
      {opened.map((group) => (
        <CalendarOpenGroups
          key={group.id}
          groups={[group]}
          place={place}
          showTime={false}
          timeZone={timeZone}
        />
      ))}
    </div>
  );
}
