import { useRef as useReference, useState } from "react";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@codebase/presentation";

import { useFittingCount } from "../../../../../hooks/calendar/use-calendar-grid-renderers/hooks/use-fitting-count/use-fitting-count";
import { useChip } from "../../../../../hooks/controls/use-chip/use-chip";
import { useAllDay } from "../../../../../hooks/layout/use-all-day/use-all-day";
import { CalendarOpenGroups } from "../../../../calendar/events-calendar/components/calendar-groups/components/calendar-open-groups/calendar-open-groups";
import { Chip } from "../../../../controls/chip/chip";

import type { CalendarEventGroup } from "../../../../calendar/events-calendar/components/calendar-groups/calendar-groups.types";
import type { EventGrouping } from "../../../../querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * One day's groups as the slim row of icons and counts.
 */
export interface CalendarAllDayIconsProperties {
  /**
   * The day as `YYYY-MM-DD` in the data's zone.
   */
  day: string;
  groupColors?: ReadonlyMap<string, string> | undefined;
  grouping?: EventGrouping | undefined;
  groups: readonly CalendarEventGroup[];
  timeZone: string;
}

// 🧩 Component

/**
 * Draws a day's groups as icon chips that fit, plus a "+N" popover for the rest.
 */
export function CalendarAllDayIcons(
  properties: Readonly<CalendarAllDayIconsProperties>,
): ReactNode {
  const { day, groupColors, grouping, groups, timeZone } = properties;

  // 🪝 Hooks
  const { partitionGroups } = useAllDay();
  const { getGroupChipProperties } = useChip();
  const row = useReference<HTMLDivElement>(null);
  const [open, setOpen] = useState<ReadonlySet<string>>(() => new Set());

  // 🏗 Setup
  const { closed, opened } = partitionGroups(groups, open);
  const fitting = useFittingCount(row, closed.length);
  const hidden = closed.slice(fitting);
  const openGroup = (id: string): void => {
    setOpen((previous) => new Set(previous).add(id));
  };

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className="flex min-w-0 flex-col gap-1"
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
              <Chip
                {...getGroupChipProperties(group, {
                  className: "h-6 shrink-0",
                  color: group.color,
                  count: group.events.length,
                  dense: true,
                  onToggle: () => {
                    openGroup(group.id);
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
                  <Chip
                    key={group.id}
                    {...getGroupChipProperties(group, {
                      color: group.color,
                      count: group.events.length,
                      onToggle: () => {
                        openGroup(group.id);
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
          day={day}
          groupColors={groupColors}
          grouping={grouping}
          groups={[group]}
          initialOpen={group.id}
          onGroupToggle={() => {
            setOpen((previous) => {
              const next = new Set(previous);

              next.delete(group.id);

              return next;
            });
          }}
          showTime={false}
          timeZone={timeZone}
        />
      ))}
    </div>
  );
}
