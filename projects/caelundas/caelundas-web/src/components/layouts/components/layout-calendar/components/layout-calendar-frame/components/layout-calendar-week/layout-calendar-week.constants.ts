import type { CalendarEventRecord } from "../../../../../../../calendar-frame/events-api.types";
import type { CalendarEvent } from "@codebase/presentation";

// 🔐 Private Constants

// 🔑 Public Constants

/**
 * What the calendar is handed, for the app places every event.
 */
export const NO_EVENTS: CalendarEvent<CalendarEventRecord>[] = [];

/** A phone's hours end above its query bar; only the grid scrolls. */
export const PHONE_HEIGHT_CLASS_NAME = "max-h-[calc(100dvh-6rem)]";

/** Wide enough for the days' button, as "Dec 13-19". */
export const WEEK_GUTTER_CLASS_NAME = "[--ec-gutter-width:6rem]";
