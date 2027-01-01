import { use } from "react";

import { AttributeLead } from "../../../../../../../calendar-page/components/index-calendar/components/attribute-lead/attribute-lead";
import { CalendarGroupsContext } from "../../../../layout-calendar.constants";
import { CalendarDayHeading } from "../../../calendar-all-day/components/calendar-day-heading/calendar-day-heading";
import { HEADINGS_ATTRIBUTE } from "../../calendar-hour-grid.constants";
import { CalendarGridRow } from "../calendar-grid-row/calendar-grid-row";

import { CalendarGroupHeading } from "./components/calendar-group-heading/calendar-group-heading";

import type { CalendarDayHeadingProperties } from "../../../calendar-all-day/components/calendar-day-heading/calendar-day-heading";
import type { CalendarGridPartProperties } from "../../calendar-hour-grid.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The days to head, and the facets that divide them.
 */
export interface CalendarGridHeadingsProperties
  extends
    CalendarGridPartProperties,
    Pick<CalendarDayHeadingProperties, "current" | "onOpenDay"> {
  className?: string;
  /**
   * The facets a row each heads, outermost first; none when nothing divides the days.
   */
  facets: readonly string[];
}

// 🧩 Component

/**
 * Heads the hour grid: a row of days, then one of groups for each facet that divides them.
 */
export function CalendarGridHeadings(
  properties: Readonly<CalendarGridHeadingsProperties>,
): ReactNode {
  const {
    className,
    current,
    days,
    facets,
    geometry,
    getEdge,
    onOpenDay,
    window,
  } = properties;

  // 🪝 Hooks
  const { fields } = use(CalendarGroupsContext);

  // 🏗 Setup
  const row = { width: geometry.width, window };
  const rows = facets.map((facet, level) => ({
    facet,
    label: fields.find(({ id }) => id === facet)?.label ?? facet,
    spans: geometry.headings[level] ?? [],
  }));

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="calendar-grid-headings"
      {...{ [HEADINGS_ATTRIBUTE]: "" }}
    >
      <CalendarGridRow
        {...row}
        className="flex min-w-0 border-y"
        label="Days"
        spans={geometry.days}
      >
        {(index) => {
          const day = days[index];

          return day === undefined ? null : (
            <div
              className="sticky start-0"
              data-slot="event-calendar-day-header"
            >
              <CalendarDayHeading
                current={current}
                day={day.day}
                groups={day.groups}
                onOpenDay={onOpenDay}
                place={day.place}
              />
            </div>
          );
        }}
      </CalendarGridRow>
      {rows.map(({ facet, label, spans }) => (
        <CalendarGridRow
          key={facet}
          {...row}
          className="flex min-w-0 border-b"
          gutter={
            <span className="flex h-full items-center justify-end gap-1 px-1 text-xs">
              <AttributeLead
                id={facet}
                label={label}
              />
              <span className="truncate">{label}</span>
            </span>
          }
          label={label}
          spans={spans}
        >
          {(index) => (
            <CalendarGroupHeading
              className={`h-full min-h-8 ${getEdge(spans[index]?.isLast ?? true)}`}
              group={spans[index]?.group}
            />
          )}
        </CalendarGridRow>
      ))}
    </div>
  );
}
