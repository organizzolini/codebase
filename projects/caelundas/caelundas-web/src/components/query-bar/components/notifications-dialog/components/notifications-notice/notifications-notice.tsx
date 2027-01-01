import type { UseNotificationsResult } from "../../../../hooks/use-notifications/use-notifications.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * What the browser and the server say of notifications.
 */
export interface NotificationsNoticeProperties extends Pick<
  UseNotificationsResult,
  "isOffered" | "support"
> {
  className?: string;
}

// 🧩 Component

/**
 * Renders why this browser cannot be notified, and how an iPhone or iPad can.
 */
export function NotificationsNotice(
  properties: Readonly<NotificationsNoticeProperties>,
): ReactNode {
  const { className, isOffered, support } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  const canInstall = isOffered && support === "install";

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="notifications-notice"
    >
      {canInstall
        ? "On an iPhone or iPad, first add this page to the Home Screen: tap Share, then Add to Home Screen. Open it from there and turn on notifications."
        : "Notifications are not available in this browser right now."}
    </div>
  );
}
