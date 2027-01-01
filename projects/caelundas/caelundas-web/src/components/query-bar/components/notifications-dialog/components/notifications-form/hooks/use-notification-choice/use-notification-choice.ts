import { useState } from "react";

import { NOTIFICATION_MOMENTS } from "../../notifications-form.constants";

import type { NotificationMoment } from "../../../../../../../../graphql/generated/operations";
import type {
  UseNotificationChoiceParameters,
  UseNotificationChoiceResult,
} from "./use-notification-choice.types";

// 🧩 Hook

/**
 * Holds the moments ticked, at first those subscribed to or else all, and tells what turning them on would do.
 */
export function useNotificationChoice(
  parameters: Readonly<UseNotificationChoiceParameters>,
): UseNotificationChoiceResult {
  const { isCurrent, subscription } = parameters;

  // 🪝 Hooks
  const [moments, setMoments] = useState<NotificationMoment[]>(
    subscription?.moments ?? NOTIFICATION_MOMENTS.map(({ moment }) => moment),
  );

  // 🏗 Setup
  const ticked = moments.toSorted().join(",");
  const isUnchanged =
    isCurrent && ticked === subscription?.moments.toSorted().join(",");
  const change = isCurrent ? "Save" : "Replace";

  // 💪 Handlers
  const onToggle: UseNotificationChoiceResult["onToggle"] = (
    moment,
    isTicked,
  ) => {
    setMoments((previous) => [
      ...previous.filter((other) => other !== moment),
      ...(isTicked ? [moment] : []),
    ]);
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    action: subscription === null ? "Turn on" : change,
    isIdle: isUnchanged || moments.length === 0,
    moments,
    onToggle,
  };
}
