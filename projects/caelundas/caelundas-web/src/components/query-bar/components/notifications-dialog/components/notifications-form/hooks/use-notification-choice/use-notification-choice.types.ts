import type { NotificationMoment } from "../../../../../../../../graphql/generated/operations";
import type { NotificationsFormProperties } from "../../notifications-form";

// 🏷️ Types

/** What this browser is notified of already, beside the page's query. */
export type UseNotificationChoiceParameters = Pick<
  NotificationsFormProperties,
  "isCurrent" | "subscription"
>;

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
