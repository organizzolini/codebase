import type { NotificationMoment } from "../../../../../../../../graphql/generated/operations";
import type { UseNotificationsResult } from "../../../../../../hooks/use-notifications/use-notifications.types";

// 🏷️ Types

/** What this browser is notified of already, beside the page's query. */
export interface UseNotificationChoiceParameters extends Pick<
  UseNotificationsResult,
  "subscription"
> {
  /** Whether the subscription is of the page's own query. */
  isCurrent: boolean;
}

/**
 * The moments ticked, and what turning them on would do.
 */
export interface UseNotificationChoiceResult {
  /** The button's word for it. */
  action: "Replace" | "Save" | "Turn on";
  /** Whether it would change nothing, or notify of nothing. */
  isIdle: boolean;
  moments: NotificationMoment[];
  onToggle: (moment: NotificationMoment, isTicked: boolean) => void;
}
