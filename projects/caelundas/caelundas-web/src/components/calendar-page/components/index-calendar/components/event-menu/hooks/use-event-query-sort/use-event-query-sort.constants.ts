import type { EventFieldLook } from "./use-event-query-sort.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** How the Sort menu draws each event field, in menu order. */
export const SORT_LOOKS: readonly EventFieldLook[] = [
  [
    "duration",
    {
      icon: "timer",
      note: "By how long the event, or the group's events, last.",
    },
  ],
  [
    "start",
    {
      icon: "calendar-arrow-down",
      note: "By when the event, or the group's first, starts.",
    },
  ],
  [
    "end",
    {
      icon: "calendar-arrow-up",
      note: "By when the event, or the group's first, ends.",
    },
  ],
];
