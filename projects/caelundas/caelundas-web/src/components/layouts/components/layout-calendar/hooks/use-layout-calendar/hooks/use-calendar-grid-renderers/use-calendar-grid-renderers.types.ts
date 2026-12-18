import type { EventGroupLevelInput } from "../../../../../../../../graphql/generated/operations";
import type { CalendarEventRecord } from "../../../../../../../index-calendar/components/layout-groups-provider/hooks/use-kept-groups/events-api.types";
import type { EventGroupField } from "../../../../../../../query-bar/components/group-strip/hooks/use-group-query/event-groups.types";
import type { AllDayMode } from "../../../../components/calendar-all-day/calendar-all-day.types";
import type { DayOpener } from "../../../../components/time-label/time-label.types";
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
  fields: readonly EventGroupField[];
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
