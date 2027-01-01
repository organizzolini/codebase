import type { NotificationSubscriptionFieldsFragment } from "../../../../../../../../graphql/generated/operations";

// 🏷️ Types

/** The days a subscription runs, either end null when open. */
export type UseNotificationDaysParameters = Pick<
  NotificationSubscriptionFieldsFragment,
  "firstDay" | "lastDay"
>;

/**
 * The days a subscription runs, in words.
 */
export interface UseNotificationDaysResult {
  days: string;
}
