import type { AllDayMode } from "../../../components/layouts/layout-calendar/components/calendar-all-day/calendar-all-day.types";
import type { DayOpener } from "../../../components/layouts/layout-calendar/components/layout-calendar-month/layout-calendar-month.types";
import type { CalendarEventRecord } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { EventGroupLevelInput } from "../../../graphql/generated/operations";
import type { UseLayoutCalendarClustersResult } from "../use-layout-calendar-clusters/use-layout-calendar-clusters.types";
import type {
  EventCalendarRenderEventProps,
  EventCalendarSegment,
} from "@codebase/presentation";
import type { ReactNode } from "react";

// 🏷️ Types

/**
 * What the renderers draw, and how the all-day row and headings behave.
 */
export interface UseCalendarGridRenderersProperties {
  allDayMode: AllDayMode;
  clustered: UseLayoutCalendarClustersResult;
  events: readonly CalendarEventRecord[];
  groupColors: ReadonlyMap<string, string> | undefined;
  grouping: readonly EventGroupLevelInput[];
  onAllDayModeChange: ((mode: AllDayMode) => void) | undefined;
  onOpenDay: DayOpener | undefined;
  timeZone: string;
}

/**
 * The functions the event calendar calls to draw its parts.
 */
export interface UseCalendarGridRenderersResult {
  renderAllDaySection: (section: {
    days: Date[];
    segments: EventCalendarSegment<CalendarEventRecord>[];
  }) => ReactNode;
  /**
   * A week's day heading as a button that opens the day; nothing for any other heading, which the calendar draws itself.
   */
  renderDayHeader: (heading: { day: Date; view: string }) => ReactNode;
  renderEvent: (
    properties: EventCalendarRenderEventProps<CalendarEventRecord>,
  ) => ReactNode;
  renderMoreContent: (properties: { day: Date }) => ReactNode;
}
