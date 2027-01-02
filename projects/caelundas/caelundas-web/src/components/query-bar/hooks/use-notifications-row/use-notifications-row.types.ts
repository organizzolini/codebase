import type { UseSkyRowsResult } from "../use-sky-rows/use-sky-rows.types";
import type { UseNotificationChoiceResult } from "./hooks/use-notification-choice/use-notification-choice.types";
import type { NotificationExtension } from "./hooks/use-notification-query/use-notification-query.types";
import type { UseNotificationsResult } from "./hooks/use-notifications/use-notifications.types";

// 🏷️ Types

/** What the branch's rows are drawn from. */
export interface NotificationRowsState {
  chosen: UseNotificationChoiceResult;
  /** The days the subscription runs, in words. */
  days: string;
  extensions: readonly NotificationExtension[];
  /** Whether the subscription is of another query than the page's. */
  hasOther: boolean;
  /** The page's own query, if it can be notified of. */
  link: string | undefined;
  notifications: UseNotificationsResult;
  onExtend: (request: NotificationExtension["request"]) => void;
  /** Turns the page to a query. */
  onOpen: (link: string) => void;
}

/** The rows Notifications joins. */
export type UseNotificationsRowParameters = UseSkyRowsResult;

/** The rows with Notifications last, and whether the link opens it. */
export interface UseNotificationsRowResult extends UseSkyRowsResult {
  isOpen: boolean;
  /** Takes that out of the link. */
  onClose: () => void;
}
