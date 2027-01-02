import { useState } from "react";

import { NEW_CHOICE } from "./use-notification-choice.constants";

import type {
  NotificationChoice,
  UseNotificationChoiceParameters,
  UseNotificationChoiceResult,
} from "./use-notification-choice.types";

// 🧩 Hook

/**
 * Holds what to be notified of: the subscription's own while the page's query is on, else a choice kept until it is turned on.
 */
export function useNotificationChoice(
  parameters: Readonly<UseNotificationChoiceParameters>,
): UseNotificationChoiceResult {
  const { link, notifications } = parameters;
  const { error, pending, subscription, turnOff, turnOn } = notifications;

  // 🪝 Hooks
  const [draft, setDraft] = useState<NotificationChoice>();
  /** The page's query at the last change asked for, else null. */
  const [askedOf, setAskedOf] = useState<null | string | undefined>(null);

  // 🏗 Setup
  const { timeZone: zone } = Intl.DateTimeFormat().resolvedOptions();
  const isOn = isAskedFor(parameters);
  // Shown as asked for, before the server answers.
  const saved = isOn ? (pending ?? subscription) : null;
  const choice = saved
    ? toChoice(saved)
    : toChoice(draft ?? subscription ?? NEW_CHOICE, zone);

  // 💪 Handlers
  const send: UseNotificationChoiceResult["send"] = (request, onDone) => {
    setAskedOf(link);
    turnOn(request, onDone);
  };
  const end = (): void => {
    setAskedOf(link);
    turnOff();
  };
  const stop = (kept: NotificationChoice): void => {
    setDraft(kept);
    end();
  };
  const change = (next: NotificationChoice): void => {
    if (saved === null) {
      setDraft(next);
      // A refusal was of the choice before.
      setAskedOf(null);
    } else if (isNothing(next)) {
      stop(next);
    } else {
      send({ ...next, link: saved.link });
    }
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    choice,
    error: askedOf === link ? error?.message : undefined,
    isEmpty: isNothing(choice),
    isOn,
    send,
    setSummaryTime: (time) => {
      change({
        ...choice,
        summaryTime: time,
        summaryZone: time === null ? null : zone,
      });
    },
    toggle: () => {
      if (isOn) {
        stop(choice);
      } else if (link !== undefined) {
        send({ ...choice, link }, () => {
          setDraft(undefined);
        });
      }
    },
    toggleMoment: (moment) => {
      const { moments } = choice;

      change({
        ...choice,
        moments: moments.includes(moment)
          ? moments.filter((other) => other !== moment)
          : [...moments, moment],
      });
    },
    turnOff: end,
    zone,
  };
}

// 🔏 Private Functions

/** Whether the page's query is on, going by a change on its way. */
function isAskedFor({
  isCurrent,
  link,
  notifications: { isOn, pending },
}: Readonly<UseNotificationChoiceParameters>): boolean {
  if (pending === null) return false;

  return (
    (isCurrent && isOn) || (pending !== undefined && pending.link === link)
  );
}

/** Whether a choice notifies of nothing, which is no subscription. */
function isNothing({
  moments,
  summaryTime,
}: Readonly<NotificationChoice>): boolean {
  return moments.length === 0 && summaryTime === null;
}

/** What is chosen alone, any summary in the zone given in place of its own. */
function toChoice(
  { moments, summaryTime, summaryZone }: Readonly<NotificationChoice>,
  zone = summaryZone,
): NotificationChoice {
  return {
    moments,
    summaryTime,
    summaryZone: summaryTime === null ? null : zone,
  };
}
