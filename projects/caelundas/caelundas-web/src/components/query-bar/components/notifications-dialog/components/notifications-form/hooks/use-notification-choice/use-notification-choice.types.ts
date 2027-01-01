import type { NotificationMoment } from "../../../../../../../../graphql/generated/operations";
import type {
  NotificationRequest,
  UseNotificationsResult,
} from "../../../../../../hooks/use-notifications/use-notifications.types";

// 🏷️ Types

/** What to be notified of, of a query. */
export type NotificationChoice = Pick<
  NotificationRequest,
  "moments" | "summaryTime" | "summaryZone"
>;

/** What this browser is notified of already, beside the page's query. */
export interface UseNotificationChoiceParameters extends Pick<
  UseNotificationsResult,
  "subscription"
> {
  /** Whether the subscription is of the page's own query. */
  isCurrent: boolean;
}

/**
 * What is chosen, and what turning them on would do.
 */
export interface UseNotificationChoiceResult extends NotificationChoice {
  /** The button's word for it. */
  action: "Replace" | "Save" | "Turn on";
  /** Whether it would change nothing, or notify of nothing. */
  isIdle: boolean;
  /** Sets the time of the daily summary, or null for none. */
  onSummaryTime: (time: null | string) => void;
  onToggle: (moment: NotificationMoment, isTicked: boolean) => void;
}
