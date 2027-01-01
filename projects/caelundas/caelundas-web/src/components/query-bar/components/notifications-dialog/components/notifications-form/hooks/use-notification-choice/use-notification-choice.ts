import { useState } from "react";

import { NEW_CHOICE } from "./use-notification-choice.constants";

import type {
  NotificationChoice,
  UseNotificationChoiceParameters,
  UseNotificationChoiceResult,
} from "./use-notification-choice.types";

// 🧩 Hook

/**
 * Holds what to be notified of, at first what is subscribed to or else every moment, and tells what turning it on would do.
 */
export function useNotificationChoice(
  parameters: Readonly<UseNotificationChoiceParameters>,
): UseNotificationChoiceResult {
  const { isCurrent, subscription } = parameters;

  const chosen = subscription ?? NEW_CHOICE;

  // 🪝 Hooks
  const [moments, setMoments] = useState(chosen.moments);

  const [summaryTime, setSummaryTime] = useState(chosen.summaryTime);

  // 🏗 Setup
  const { timeZone } = Intl.DateTimeFormat().resolvedOptions();
  const choice = {
    moments,
    summaryTime,
    summaryZone: summaryTime === null ? null : timeZone,
  };
  const isUnchanged = isCurrent && toKey(choice) === toKey(chosen);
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
    ...choice,
    action: subscription === null ? "Turn on" : change,
    isIdle: isUnchanged || isIncomplete(choice),
    onSummaryTime: setSummaryTime,
    onToggle,
  };
}

// 🔏 Private Functions

/** Whether it notifies of nothing, or its time field is not yet all entered. */
function isIncomplete({
  moments,
  summaryTime,
}: Readonly<NotificationChoice>): boolean {
  return summaryTime === "" || (summaryTime === null && moments.length === 0);
}

/** What tells one choice from another, whatever the order it was ticked in. */
function toKey({
  moments,
  summaryTime,
  summaryZone,
}: Readonly<NotificationChoice>): string {
  return JSON.stringify([moments.toSorted(), summaryTime, summaryZone]);
}
