import type {
  NotificationMoment,
  NotificationSubscriptionFieldsFragment,
} from "../../../../graphql/generated/operations";
import type { PushSupport } from "./hooks/use-push-browser/use-push-browser.types";

// 🏷️ Types

/** A query's link, and what of its events to be notified of. */
export interface NotificationRequest {
  link: string;
  moments: NotificationMoment[];
  /** When to sum up the ongoing events daily, as `HH:mm`. */
  summaryTime: null | string;
  /** The IANA zone of that time. */
  summaryZone: null | string;
}

/**
 * The one query this browser has, and how to change it.
 */
export interface UseNotificationsResult {
  /** Forgets why the last change failed. */
  clearError: () => void;
  /** Why the last change failed. */
  error: Error | null;
  /** Whether the server sends notifications; not before it says so. */
  isOffered: boolean;
  /** Whether there is a subscription whose last day is not over. */
  isOn: boolean;
  /** Whether a change is on its way. */
  isPending: boolean;
  subscription: NotificationSubscriptionFieldsFragment | null;
  support: PushSupport;
  turnOff: () => void;
  /** Notifies of a query, in place of any other, then tells the caller. */
  turnOn: (request: NotificationRequest, onDone?: () => void) => void;
}
