import type {
  CalendarEventRecord,
  LevelsGrouping,
} from "../../../../../../../calendar-frame/events-api.types";
import type { EventGroupField } from "../../../../../../../query-bar/hooks/use-group-query/event-groups.types";
import type { GridLayoutName } from "../../../../../../../query-bar/hooks/use-layout-parameters/layout-names.types";
import type { AllDayMode } from "../../../../components/calendar-all-day/calendar-all-day.types";
import type { DayOpener } from "../../../../layout-calendar.types";
import type { UseLayoutCalendarClustersResult } from "../use-layout-calendar-clusters/use-layout-calendar-clusters.types";
import type { EventCalendarRenderEventProps } from "@codebase/presentation";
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
  grouping: LevelsGrouping;
  layout: GridLayoutName;
  onAllDayModeChange: ((mode: AllDayMode) => void) | undefined;
  onOpenDay: DayOpener | undefined;
  timeZone: string;
}

/**
 * The functions the event calendar calls to draw its parts.
 */
export interface UseCalendarGridRenderersResult {
  renderAllDaySection: (section: { days: Date[] }) => ReactNode;
  /**
   * A week's or day's heading as a button stepping its all-day column; nothing for any other, which the calendar draws itself.
   */
  renderDayHeader: (heading: { day: Date; view: string }) => ReactNode;
  renderEvent: (
    properties: EventCalendarRenderEventProps<CalendarEventRecord>,
  ) => ReactNode;
  renderMoreContent: (properties: { day: Date }) => ReactNode;
}
