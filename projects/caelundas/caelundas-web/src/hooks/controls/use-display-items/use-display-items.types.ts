import type { CalendarViewName } from "../../../components/calendar-display/events-calendar/components/calendar-views/calendar-views.types";
import type { ConstellationListing } from "../../calendar/use-night-sky/night-sky.types";
import type { CascaderNode } from "@codebase/presentation";

// 🏷️ Types

/**
 * The Display menu's nested choices.
 */
export interface UseDisplayItemsResult {
  /**
   * The nested choices: each part of how the calendar looks, with its own icon.
   */
  createDisplayItems: (
    choices: Readonly<{
      listing: readonly ConstellationListing[];
      view?: CalendarViewName;
    }>,
  ) => CascaderNode[];
  // TODO: Declare what the hook returns.
}
