import type {
  FilteringInput,
  NotificationSubscriptionFieldsFragment,
} from "../../../../../../graphql/generated/operations";
import type { NotificationRequest } from "../../../../hooks/use-notifications/use-notifications.types";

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
  /** The query's filter with its days; nothing when it has none. */
  filtering: FilteringInput | undefined;
  /** Whether a subscription is of the page's own query. */
  isCurrent: (subscription: NotificationSubscriptionFieldsFragment) => boolean;
  /** The query string that opens the page's query. */
  link: string;
  /** Each later last day a subscription can have, its query kept. */
  listExtensions: (
    subscription: NotificationSubscriptionFieldsFragment,
  ) => NotificationExtension[];
  /** Turns the page to a query, the dialog still open. */
  openLink: (link: string) => void;
}
