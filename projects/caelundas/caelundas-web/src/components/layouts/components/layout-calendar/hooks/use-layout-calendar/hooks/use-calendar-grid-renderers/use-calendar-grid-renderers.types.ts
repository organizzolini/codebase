import type {
  CalendarEventRecord,
  FacetsGrouping,
} from "../../../../../../../calendar-frame/events-api.types";
import type { EventGroupField } from "../../../../../../../query-bar/hooks/use-group-query/event-groups.types";
import type { UseLayoutCalendarClustersResult } from "../use-layout-calendar-clusters/use-layout-calendar-clusters.types";
import type { EventCalendarRenderEventProps } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🏷️ Types

/**
 * What the renderer draws.
 */
export interface UseCalendarGridRenderersProperties {
  clustered: UseLayoutCalendarClustersResult;
  fields: readonly EventGroupField[];
  groupColors: ReadonlyMap<string, string> | undefined;
  grouping: FacetsGrouping;
  timeZone: string;
}

/**
 * The function the event calendar calls to draw an event.
 */
export interface UseCalendarGridRenderersResult {
  renderEvent: (
    properties: EventCalendarRenderEventProps<CalendarEventRecord>,
  ) => ReactNode;
}
