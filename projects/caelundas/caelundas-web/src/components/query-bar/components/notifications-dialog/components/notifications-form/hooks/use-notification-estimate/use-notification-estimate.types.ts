import type { NotificationMoment } from "../../../../../../../../graphql/generated/operations";

// 🏷️ Types

/** The query to count the notifications of. */
export interface UseNotificationEstimateParameters {
  link: string | undefined;
  moments: NotificationMoment[];
}

/**
 * How many notifications to expect.
 */
export interface UseNotificationEstimateResult {
  /** The count in words; nothing with no query to count. */
  estimate: string | undefined;
}
