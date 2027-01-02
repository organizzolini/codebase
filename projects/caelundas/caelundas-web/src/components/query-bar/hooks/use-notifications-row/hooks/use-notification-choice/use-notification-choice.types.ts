import type { NotificationMoment } from "../../../../../../graphql/generated/operations";
import type { UseNotificationQueryResult } from "../use-notification-query/use-notification-query.types";
import type {
  NotificationRequest,
  UseNotificationsResult,
} from "../use-notifications/use-notifications.types";

// 🏷️ Types

/** What to be notified of, of a query. */
export type NotificationChoice = Pick<
  NotificationRequest,
  "moments" | "summaryTime" | "summaryZone"
>;

/** The page's query, beside what this browser is notified of. */
export interface UseNotificationChoiceParameters extends Pick<
  UseNotificationQueryResult,
  "link"
> {
  /** Whether the subscription is of the page's own query. */
  isCurrent: boolean;
  notifications: UseNotificationsResult;
}

/**
 * What is chosen of the page's query, and how to change it.
 */
export interface UseNotificationChoiceResult {
  choice: NotificationChoice;
  /** Why the last change asked for on this query failed. */
  error: string | undefined;
  /** Whether nothing is chosen to be notified of. */
  isEmpty: boolean;
  /** Whether the page's query is on, or on its way to be. */
  isOn: boolean;
  /** Replaces the subscription, then tells the caller. */
  send: UseNotificationsResult["turnOn"];
  /** Sets the time of the daily summary, or null for none. */
  setSummaryTime: (time: null | string) => void;
  toggle: () => void;
  toggleMoment: (moment: NotificationMoment) => void;
  /** Ends the subscription, whatever query it is of. */
  turnOff: () => void;
  /** The browser's own IANA zone. */
  zone: string;
}
