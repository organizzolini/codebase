import type { CalendarEventRecord } from "../../../../../../../calendar-frame/events-api.types";
import type { EventCalendarRenderEventProps } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🏷️ Types

/**
 * What the renderer draws.
 */
export interface UseCalendarGridRenderersProperties {
  /**
   * The long event each start or end block stands for, by the block's id.
   */
  origins: ReadonlyMap<string, CalendarEventRecord>;
}

/**
 * The function the event calendar calls to draw an event.
 */
export interface UseCalendarGridRenderersResult {
  renderEvent: (
    properties: EventCalendarRenderEventProps<CalendarEventRecord>,
  ) => ReactNode;
}
