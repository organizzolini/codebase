import { createContext } from "react";

import { addCalendarDays } from "../../hooks/use-calendar-days/calendar-days.utilities";

import type { DerivedPeriodId } from "../../../../../query-bar/hooks/use-group-query/event-groups.types";
import type { EventQueryValue } from "./event-menu.types";

// 🔐 Private Constants

/**
 * Writes a `YYYY-MM-DD` day at noon UTC as a short date.
 */
const formatShortDay = (day: string): string =>
  new Date(`${day}T12:00:00.000Z`).toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });

// 🔑 Public Constants

/** Writes each period of a moment in its zone. */
export const PERIOD_FORMATTERS: Readonly<
  Record<DerivedPeriodId, (day: string, date: Date, timeZone: string) => string>
> = {
  century: (day) => `${day.slice(0, "YY".length)}00s`,
  day: (day) => `${formatShortDay(day)}, ${day.slice(0, "YYYY".length)}`,
  decade: (day) => `${day.slice(0, "YYY".length)}0s`,
  hour: (_day, date, timeZone) =>
    date
      .toLocaleTimeString("en-US", { hour: "numeric", timeZone })
      .replaceAll(" ", " "),
  month: (day) =>
    `${new Date(`${day}T12:00:00.000Z`).toLocaleDateString("en-US", {
      month: "long",
      timeZone: "UTC",
    })} ${day.slice(0, "YYYY".length)}`,
  week: (day) =>
    `Week of ${formatShortDay(addCalendarDays(day, -new Date(`${day}T12:00:00.000Z`).getUTCDay()))}`,
  weekday: (day) =>
    new Date(`${day}T12:00:00.000Z`).toLocaleDateString("en-US", {
      timeZone: "UTC",
      weekday: "long",
    }),
  year: (day) => day.slice(0, "YYYY".length),
};

/** The link's query for event menus; without it, none draw. */
export const EventQueryContext = createContext<EventQueryValue | undefined>(
  undefined,
);

/**
 * Lets a long submenu scroll rather than leave the screen.
 */
export const SUBMENU_CLASS_NAME = "max-h-80 min-w-48";

/** Marks a menu already open above, so inner events add none. */
export const EventQueryNestedContext = createContext<boolean>(false);
