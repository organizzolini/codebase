import { createContext } from "react";

import { addCalendarDays } from "../../calendar-display/events-calendar/components/calendar-window/calendar-window.utilities";

import type { DerivedPeriodId } from "../../calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { EventQueryValue } from "./event-query-menu.types";

// ♟️ Constants

/**
 * Writes a `YYYY-MM-DD` day at noon UTC as a short date.
 */
const formatShortDay = (day: string): string =>
  new Date(`${day}T12:00:00.000Z`).toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });

/**
 * Writes each period of a moment, from its zone's `YYYY-MM-DD` day, the moment and the zone.
 */
export const PERIOD_FORMATTERS: Readonly<
  Record<DerivedPeriodId, (day: string, date: Date, timeZone: string) => string>
> = {
  day: (day) => `${formatShortDay(day)}, ${day.slice(0, "YYYY".length)}`,
  hour: (_day, date, timeZone) =>
    date
      .toLocaleTimeString("en-US", { hour: "numeric", timeZone })
      .replaceAll(" ", " "),
  month: (day) =>
    `${new Date(`${day}T12:00:00.000Z`).toLocaleDateString("en-US", {
      month: "long",
      timeZone: "UTC",
    })} ${day.slice(0, "YYYY".length)}`,
  quarter: (day) =>
    `Q${String(Math.ceil(Number(day.slice("YYYY-".length, "YYYY-MM".length)) / 3))} ${day.slice(0, "YYYY".length)}`,
  week: (day) =>
    `Week of ${formatShortDay(addCalendarDays(day, -new Date(`${day}T12:00:00.000Z`).getUTCDay()))}`,
  weekday: (day) =>
    new Date(`${day}T12:00:00.000Z`).toLocaleDateString("en-US", {
      timeZone: "UTC",
      weekday: "long",
    }),
  year: (day) => day.slice(0, "YYYY".length),
};

/**
 * Hands the link's query to the events drawing a menu; without it they draw none.
 */
export const EventQueryContext = createContext<EventQueryValue | undefined>(
  undefined,
);

/**
 * Lets a long submenu scroll rather than leave the screen.
 */
export const SUBMENU_CLASS_NAME = "max-h-80 min-w-48";

/**
 * Marks that an event's menu is already open from a box around this one, so the inner event adds none.
 */
export const EventQueryNestedContext = createContext<boolean>(false);

/**
 * The name of the tag root whose Zodiac holds the sign dimensions.
 */
export const SIGN_ROOT_NAME = "Sign";

/**
 * The tags the data lists beside Zodiac that the menu draws inside it, after its signs.
 */
export const ZODIAC_DIMENSIONS: readonly string[] = [
  "Element",
  "Modality",
  "Polarity",
];
