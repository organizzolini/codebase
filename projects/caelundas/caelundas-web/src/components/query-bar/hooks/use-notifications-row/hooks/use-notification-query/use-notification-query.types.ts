import type { NotificationSubscriptionFieldsFragment } from "../../../../../../graphql/generated/operations";
import type { NotificationRequest } from "../use-notifications/use-notifications.types";

// 🏷️ Types

/** A later last day a subscription can have. */
export interface NotificationExtension {
  label: string;
  request: NotificationRequest;
}

/**
 * The page's query for notifications, and the subscription's later days.
 */
export interface UseNotificationQueryResult {
  /** Whether a subscription is of the page's own query. */
  isCurrent: (subscription: NotificationSubscriptionFieldsFragment) => boolean;
  /** The query string that opens the page's query; nothing with no filter but days. */
  link: string | undefined;
  /** Each later last day a subscription can have, its query kept. */
  listExtensions: (
    subscription: NotificationSubscriptionFieldsFragment,
  ) => NotificationExtension[];
  /** Turns the page to a query, as a new visit unless it replaces this one; a menu stays open. */
  openLink: (link: string, replace?: boolean) => void;
}
