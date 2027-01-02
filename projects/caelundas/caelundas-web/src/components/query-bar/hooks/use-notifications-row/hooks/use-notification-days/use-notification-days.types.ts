import type { NotificationSubscriptionFieldsFragment } from "../../../../../../graphql/generated/operations";

// 🏷️ Types

/** A subscription, each end of its days null when open. */
export interface UseNotificationDaysParameters {
  subscription: null | Pick<
    NotificationSubscriptionFieldsFragment,
    "firstDay" | "lastDay"
  >;
}

/**
 * The days a subscription runs, in words.
 */
export interface UseNotificationDaysResult {
  days: string;
}
