import { NOTIFICATION_MOMENTS } from "../../use-notifications-row.constants";

import type { NotificationChoice } from "./use-notification-choice.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** What a browser with no subscription is first offered. */
export const NEW_CHOICE: NotificationChoice = {
  moments: NOTIFICATION_MOMENTS.map(({ moment }) => moment),
  summaryTime: null,
  summaryZone: null,
};
