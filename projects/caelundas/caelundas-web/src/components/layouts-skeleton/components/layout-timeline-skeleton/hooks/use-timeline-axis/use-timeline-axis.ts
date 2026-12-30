import { useMemo } from "react";

import {
  addCalendarDays,
  getTimelineDays,
  toDays,
} from "../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities";
import { useDayFormat } from "../../../../../calendar-page/components/index-calendar/hooks/use-day-format/use-day-format";
import {
  DAYS_PER_WEEK,
  MILLISECONDS_PER_DAY,
} from "../../../../../layouts/components/layout-calendar/components/layout-calendar-frame/components/layout-calendar-month/layout-calendar-month.constants";
import {
  COLUMN_MINUTES,
  TIMELINE_UNIT_WIDTHS,
} from "../../../../../layouts/components/layout-sections/components/layout-timeline/hooks/use-layout-timeline-clusters/hooks/use-bar-clustering/use-bar-clustering.constants";

import type { TimelineScale } from "../../../../../query-bar/hooks/use-layout-parameters/layout-names.types";
import type { SkeletonDays } from "../../../../layouts-skeleton.types";
import type {
  TimelineAxisPart,
  UseTimelineAxisResult,
} from "./use-timeline-axis.types";

// 🧩 Hook

/**
 * Names the columns of a timeline's header as the Gantt does, from its days alone.
 */
export function useTimelineAxis(
  days: Readonly<SkeletonDays>,
): UseTimelineAxisResult {
  const { anchor, scale, today } = days;

  // 🪝 Hooks
  const { formatDayHeading } = useDayFormat();

  // 🏗 Setup
  const { center, headings, units, width } = useMemo(() => {
    const visible = getTimelineDays(scale, anchor);
    const shown = listDays(visible);
    const toLabel = (label: string | undefined): string | undefined =>
      today === undefined ? undefined : label;
    const columns = listColumns(scale, shown, formatDayHeading);

    return {
      center:
        (toOpening(anchor) - visible.start.getTime()) /
        (visible.end.getTime() - visible.start.getTime()),
      headings: listHeadings(scale, shown).map((heading) =>
        heading.map((part) => ({
          ...part,
          label: toLabel(part.label),
        })),
      ),
      units: columns.map((unit) => ({
        ...unit,
        isToday: today?.startsWith(unit.key) ?? false,
        label: toLabel(unit.label),
      })),
      width: `${String(columns.length * TIMELINE_UNIT_WIDTHS[scale])}rem`,
    };
  }, [anchor, formatDayHeading, scale, today]);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { center, headings, units, width };
}

// 🔏 Private Functions

/**
 * Writes a `YYYY-MM-DD` day.
 */
function formatDay(day: string, options: Intl.DateTimeFormatOptions): string {
  return new Date(day).toLocaleDateString("en-US", {
    ...options,
    timeZone: "UTC",
  });
}

/**
 * Joins the days that share a part, each as long as its days.
 */
function joinDays(
  days: readonly string[],
  toPart: (day: string) => Omit<TimelineAxisPart, "span">,
): TimelineAxisPart[] {
  const parts: TimelineAxisPart[] = [];

  for (const day of days) {
    const part = toPart(day);
    const last = parts.at(-1);

    if (last?.key === part.key) {
      last.span += 1;
    } else {
      parts.push({ ...part, span: 1 });
    }
  }

  return parts;
}

/**
 * The columns of a scale: a day's quarter hours, a year's months, else days.
 */
function listColumns(
  scale: TimelineScale,
  days: readonly string[],
  formatHeading: (day: Date, timeZone: string) => string,
): TimelineAxisPart[] {
  if (scale === "day") return listQuarterHours();
  if (scale === "year") return joinDays(days, toMonth);

  return joinDays(days, (day) => ({
    key: day,
    label: formatHeading(new Date(day), "UTC"),
  }));
}

/**
 * Lists every day of a span.
 */
function listDays(span: Readonly<Parameters<typeof toDays>[0]>): string[] {
  const [first, last] = toDays(span);
  const days: string[] = [];

  for (let day = first; day <= last; day = addCalendarDays(day, 1)) {
    days.push(day);
  }

  return days;
}

/**
 * The rows heading a scale's columns, as the timeline stacks them.
 */
function listHeadings(
  scale: TimelineScale,
  days: readonly string[],
): TimelineAxisPart[][] {
  const rows = {
    day: [toFullDay],
    month: [toFullMonth, toWeek],
    week: [toFullMonth, toWeek],
    year: [toYear, toHalf, toQuarter],
  };

  return rows[scale].map((toPart) => joinDays(days, toPart));
}

/**
 * The columns of a day, each named by its clock time.
 */
function listQuarterHours(): TimelineAxisPart[] {
  return Array.from(
    { length: COLUMN_MINUTES.month / COLUMN_MINUTES.day },
    (_, index) => {
      const minutes = index * COLUMN_MINUTES.day;
      const hour = Math.floor(minutes / 60) % 12 || 12;

      return {
        key: `m${String(minutes)}`,
        label: `${String(hour)}:${String(minutes % 60).padStart(2, "0")}`,
        span: 1,
      };
    },
  );
}

/**
 * The day itself, in full: `Wednesday, December 30, 2026`.
 */
function toFullDay(day: string): Omit<TimelineAxisPart, "span"> {
  return {
    key: day,
    label: formatDay(day, {
      day: "numeric",
      month: "long",
      weekday: "long",
      year: "numeric",
    }),
  };
}

/**
 * The month a day is in, in full: `December 2026`.
 */
function toFullMonth(day: string): Omit<TimelineAxisPart, "span"> {
  return {
    key: day.slice(0, "YYYY-MM".length),
    label: formatDay(day, { month: "long", year: "numeric" }),
  };
}

/**
 * The half a day is in: `H2 2026`.
 */
function toHalf(day: string): Omit<TimelineAxisPart, "span"> {
  const label = `${day.slice(5, 7) < "07" ? "H1" : "H2"} ${day.slice(0, 4)}`;

  return { key: label, label };
}

/**
 * The month a day is in: `Dec`.
 */
function toMonth(day: string): Omit<TimelineAxisPart, "span"> {
  return {
    key: day.slice(0, "YYYY-MM".length),
    label: formatDay(day, { month: "short" }),
  };
}

/**
 * The moment the Gantt centers on: the anchor's own hour in the reader's zone.
 */
function toOpening(anchor: Readonly<Date>): number {
  return Date.UTC(
    anchor.getUTCFullYear(),
    anchor.getUTCMonth(),
    anchor.getUTCDate(),
    anchor.getHours(),
  );
}

/**
 * The quarter a day is in: `Q4 2026`.
 */
function toQuarter(day: string): Omit<TimelineAxisPart, "span"> {
  const label = `Q${String(Math.ceil(Number(day.slice(5, 7)) / 3))} ${day.slice(0, 4)}`;

  return { key: label, label };
}

/**
 * The week a day is in: `W50 Dec 6 - 12`, numbered from the week holding January 1, not as ISO weeks are.
 */
function toWeek(day: string): Omit<TimelineAxisPart, "span"> {
  const sunday = addCalendarDays(day, -new Date(day).getUTCDay());
  const saturday = addCalendarDays(sunday, DAYS_PER_WEEK - 1);
  const yearStart = new Date(`${saturday.slice(0, 4)}-01-01`);
  const days =
    (new Date(saturday).getTime() - yearStart.getTime()) / MILLISECONDS_PER_DAY;
  const week = Math.floor(days / DAYS_PER_WEEK) + 1;

  return {
    key: sunday,
    label: `W${String(week)} ${formatDay(sunday, { day: "numeric", month: "short" })} - ${formatDay(saturday, { day: "numeric" })}`,
  };
}

/**
 * The year a day is in: `2026`.
 */
function toYear(day: string): Omit<TimelineAxisPart, "span"> {
  const label = day.slice(0, 4);

  return { key: label, label };
}
