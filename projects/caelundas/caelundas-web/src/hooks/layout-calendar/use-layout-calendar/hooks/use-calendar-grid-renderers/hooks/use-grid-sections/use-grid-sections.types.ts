import type { AllDayMode } from "../../../../../../../components/layouts/layout-calendar/components/calendar-all-day/calendar-all-day.types";
import type { CalendarEventRecord } from "../../../../../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { EventGroupLevelInput } from "../../../../../../../graphql/generated/operations";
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
 * The functions the event calendar draws its all-day row and its "+N more" lists with.
 */
export interface UseGridSectionsResult {
  renderAllDaySection: (section: {
    days: Date[];
    segments: EventCalendarSegment<CalendarEventRecord>[];
  }) => ReactNode;
  renderMoreContent: (properties: { day: Date }) => ReactNode;
}
