import { useNotificationEstimate } from "./hooks/use-notification-estimate/use-notification-estimate";

import type { UseNotificationEstimateParameters } from "./hooks/use-notification-estimate/use-notification-estimate.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The query to count the notifications of. */
export interface NotificationEstimateProperties extends UseNotificationEstimateParameters {
  className?: string;
}

// 🧩 Component

/**
 * Renders how many notifications a query would send, counted only while drawn.
 */
export function NotificationEstimate(
  properties: Readonly<NotificationEstimateProperties>,
): ReactNode {
  const { className, link, moments } = properties;

  // 🪝 Hooks
  const { estimate } = useNotificationEstimate({ link, moments });

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="notification-estimate"
    >
      {estimate}
    </div>
  );
}
