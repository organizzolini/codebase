import type {
  FilteringInput,
  NotificationMoment,
} from "../../../../../../../../graphql/generated/operations";

// 🏷️ Types

/** The query to count the notifications of. */
export interface UseNotificationEstimateParameters {
  filtering: FilteringInput | undefined;
  moments: NotificationMoment[];
}

/**
 * How many notifications to expect.
 */
export interface UseNotificationEstimateResult {
  /** The count in words; nothing with no query to count. */
  estimate: string | undefined;
}
