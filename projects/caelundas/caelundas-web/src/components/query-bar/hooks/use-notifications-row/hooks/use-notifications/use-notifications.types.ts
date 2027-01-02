import type {
  NotificationMoment,
  NotificationSubscriptionFieldsFragment,
} from "../../../../../../graphql/generated/operations";
import type { PushSupport } from "./hooks/use-push-browser/use-push-browser.types";

// 🏷️ Types

/** A change to ask for, and who is told of it. */
export interface NotificationChange {
  onDone?: (() => void) | undefined;
  /** What to be notified of, or null to turn notifications off. */
  request: NotificationRequest | null;
}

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
  /** Why the last change failed. */
  error: Error | null;
  /** Whether the server is yet to say anything. */
  isLoading: boolean;
  /** Whether the server sends notifications; not before it says so. */
  isOffered: boolean;
  /** Whether there is a subscription whose last day is not over. */
  isOn: boolean;
  /** The change on its way, null to turn them off; nothing with none. */
  pending: NotificationRequest | null | undefined;
  subscription: NotificationSubscriptionFieldsFragment | null;
  support: PushSupport;
  turnOff: () => void;
  /** Notifies of a query, in place of any other, then tells the caller. */
  turnOn: (request: NotificationRequest, onDone?: () => void) => void;
}
