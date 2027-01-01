import { Button } from "@codebase/presentation";

import { useNotificationDays } from "./hooks/use-notification-days/use-notification-days";

import type { NotificationSubscriptionFieldsFragment } from "../../../../../../graphql/generated/operations";
import type {
  NotificationRequest,
  UseNotificationsResult,
} from "../../../../hooks/use-notifications/use-notifications.types";
import type { NotificationExtension } from "../../hooks/use-notification-query/use-notification-query.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The query notified of, and what can be done with it.
 */
export interface CurrentNotificationsProperties extends Pick<
  UseNotificationsResult,
  "isOn" | "isPending" | "turnOff"
> {
  className?: string;
  /** The later last days it can have; none when its days are open. */
  extensions: readonly NotificationExtension[];
  onExtend: (request: NotificationRequest) => void;
  subscription: NotificationSubscriptionFieldsFragment;
}

// 🧩 Component

/**
 * Renders the query this browser is notified of: until when, its link, and longer days.
 */
export function CurrentNotifications(
  properties: Readonly<CurrentNotificationsProperties>,
): ReactNode {
  const { className, extensions, isOn, isPending, subscription } = properties;
  const { onExtend, turnOff } = properties;

  // 🪝 Hooks
  const { days } = useNotificationDays(subscription);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="current-notifications"
    >
      <p>
        Notifications {isOn ? "are on" : "have ended"} for{" "}
        <a
          className="underline underline-offset-3"
          href={`/${subscription.link}`}
        >
          the query you chose
        </a>{" "}
        {days}.
      </p>
      {extensions.length > 0 && (
        <div
          aria-label="Extend by"
          className="flex flex-wrap items-center gap-2"
          role="group"
        >
          <span aria-hidden="true">Extend by</span>
          {extensions.map(({ label, request }) => (
            <Button
              key={label}
              disabled={isPending}
              onClick={() => {
                onExtend(request);
              }}
              size="sm"
              variant="outline"
            >
              {label}
            </Button>
          ))}
        </div>
      )}
      <Button
        className="self-start"
        disabled={isPending}
        onClick={turnOff}
        size="sm"
        variant="outline"
      >
        Turn off
      </Button>
    </div>
  );
}
