import type { EventGroupLevelInput } from "../../../../../../../../../../graphql/generated/operations";
import type { CalendarEventRecord } from "../../../../../../../../../query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { AllDayMode } from "../../../../../../components/calendar-all-day/calendar-all-day.types";
import type { EventCalendarSegment } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🏷️ Types

/**
 * What the all-day row and the "+N more" lists draw from.
 */
export interface UseGridSectionsProperties {
  allDayMode: AllDayMode;
  events: readonly CalendarEventRecord[];
  groupColors: ReadonlyMap<string, string> | undefined;
  grouping: readonly EventGroupLevelInput[];
  onAllDayModeChange: ((mode: AllDayMode) => void) | undefined;
  timeZone: string;
}

/**
 * The functions drawing the all-day row and "+N more" lists.
 */
export interface UseGridSectionsResult {
  renderAllDaySection: (section: {
    days: Date[];
    segments: EventCalendarSegment<CalendarEventRecord>[];
  }) => ReactNode;
  renderMoreContent: (properties: { day: Date }) => ReactNode;
}
