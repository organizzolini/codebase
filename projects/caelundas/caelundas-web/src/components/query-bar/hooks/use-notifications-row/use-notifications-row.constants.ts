import type { NotificationMoment } from "../../../../graphql/generated/operations";

// 🔐 Private Constants

// 🔑 Public Constants

/** The time a daily summary is first offered at. */
export const DEFAULT_SUMMARY_TIME = "08:00";

/** What the server keeps of a browser. */
export const KEPT_NOTE =
  "No account is needed. Only the query, this browser's push address and the time and time zone of a daily summary are kept, until you turn notifications off.";

/** What a search finds every row by, without its branch. */
export const KEYWORDS = ["Notifications"];

/** An event's moments to be notified of, in order. */
export const NOTIFICATION_MOMENTS: readonly {
  label: string;
  moment: NotificationMoment;
}[] = [
  { label: "Happens, if it has no length", moment: "HAPPEN" },
  { label: "Starts", moment: "START" },
  { label: "Ends", moment: "END" },
];

/** The values of the rows that are ticked. */
export const NOTIFICATION_ROWS = {
  moment: "notifications:moment:",
  summary: "notifications:summary",
  toggle: "notifications:on",
} as const;

/** Why a browser cannot be notified, and how an iPhone can. */
export const UNAVAILABLE_NOTES = {
  install: {
    label: "Add this page to the Home Screen",
    note: "An iPhone or iPad is notified only from there: tap Share, then Add to Home Screen. Open it from there and turn on notifications.",
  },
  none: {
    label: "Not available",
    note: "Notifications are not available in this browser right now.",
  },
} as const;
