import type { NotificationMoment } from "../../notifications.entities";

// 🔐 Private Constants

// 🔑 Public Constants

/** Where the site is served, whose pages a notification opens. */
export const SITE_URL = "https://caelundas.organizzolini.net/";

/** The query string that opens the site's notification settings. */
export const SETTINGS_LINK = "?notifications=open";

/** The longest link sent whole: a push holds 4 KB, its text included. */
export const MAXIMUM_LINK_LENGTH = 1536;

/** The most events one notification names. */
export const MAXIMUM_LINES = 5;

/** The most ongoing events a daily summary names. */
export const MAXIMUM_ONGOING_LINES = 10;

/** Up to how many of each unit a length is written in, before the next. */
export const LENGTH_THRESHOLDS = { d: 60, h: 48, m: 90, M: 24 };

/** What an event's name is followed by. */
export const MOMENT_ENDINGS: Readonly<Record<NotificationMoment, string>> = {
  end: " ends",
  happen: "",
  start: " starts",
};
