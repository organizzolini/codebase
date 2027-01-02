import { useNavigate, useSearch } from "@tanstack/react-router";
import { ArrowRight, Bell } from "lucide-react";
import { createElement } from "react";

import { NotificationEstimate } from "../../components/notification-estimate/notification-estimate";
import { SummaryTime } from "../../components/summary-time/summary-time";

import { useNotificationChoice } from "./hooks/use-notification-choice/use-notification-choice";
import { useNotificationDays } from "./hooks/use-notification-days/use-notification-days";
import { useNotificationQuery } from "./hooks/use-notification-query/use-notification-query";
import { useNotifications } from "./hooks/use-notifications/use-notifications";
import {
  DEFAULT_SUMMARY_TIME,
  KEPT_NOTE,
  KEYWORDS,
  NOTIFICATION_MOMENTS,
  NOTIFICATION_ROWS,
  UNAVAILABLE_NOTES,
} from "./use-notifications-row.constants";

import type { UseNotificationChoiceResult } from "./hooks/use-notification-choice/use-notification-choice.types";
import type { UseNotificationsResult } from "./hooks/use-notifications/use-notifications.types";
import type {
  NotificationRowsState,
  UseNotificationsRowParameters,
  UseNotificationsRowResult,
} from "./use-notifications-row.types";
import type { QueryMenuNode } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🧩 Hook

/**
 * Adds the Notifications branch to the rows where the browser and the server offer them, its options in the columns beside it.
 */
export function useNotificationsRow(
  parameters: Readonly<UseNotificationsRowParameters>,
): UseNotificationsRowResult {
  const { items, onPick, picked } = parameters;

  // 🪝 Hooks
  const navigate = useNavigate({ from: "/" });
  const isOpen = useSearch({
    from: "/",
    select: ({ notifications }) => notifications === "open",
  });
  const notifications = useNotifications();
  const query = useNotificationQuery();
  const { subscription, support } = notifications;
  const { days } = useNotificationDays({ subscription });
  const isCurrent = subscription !== null && query.isCurrent(subscription);
  const chosen = useNotificationChoice({
    isCurrent,
    link: query.link,
    notifications,
  });

  // 🏗 Setup
  const isOffered = notifications.isOffered || isOpen;
  const isReady = notifications.isOffered && support === "ready";
  const state: NotificationRowsState = {
    chosen,
    days,
    extensions: subscription === null ? [] : query.listExtensions(subscription),
    hasOther: subscription !== null && !isCurrent,
    link: query.link,
    notifications,
    onExtend: (request) => {
      // A change on its way is newer than the subscription.
      const asked = isCurrent ? { ...request, ...chosen.choice } : request;

      chosen.send(asked, () => {
        // The page's own query keeps pace with the subscribed one.
        if (isCurrent) query.openLink(request.link, true);
      });
    },
    onOpen: query.openLink,
  };

  // 💪 Handlers
  const handlePick = (slug: string): void => {
    const moment = NOTIFICATION_MOMENTS.find(
      (entry) => slug === `${NOTIFICATION_ROWS.moment}${entry.moment}`,
    );

    if (moment) {
      chosen.toggleMoment(moment.moment);
    } else if (slug === NOTIFICATION_ROWS.summary) {
      chosen.setSummaryTime(
        chosen.choice.summaryTime === null ? DEFAULT_SUMMARY_TIME : null,
      );
    } else {
      chosen.toggle();
    }
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    isOpen,
    // A link that opens the row tells a browser without them so.
    items: isOffered
      ? [...items, toNotificationsBranch(state, { isOpen, isReady })]
      : items,
    onClose: () => {
      void navigate({
        replace: true,
        resetScroll: false,
        search: (previous) => ({ ...previous, notifications: undefined }),
      });
    },
    onPick: (slugs) => {
      const [slug = ""] = slugs;

      // One press ticks one of these rows.
      if (slug.startsWith("notifications:")) handlePick(slug);
      else onPick(slugs);
    },
    picked: isReady ? [...picked, ...listPicked(chosen)] : picked,
  };
}

// 🔏 Private Functions

/** The way to the query subscribed to, while the page shows another. */
function listOtherRows({
  days,
  hasOther,
  notifications: { isOn, subscription },
  onOpen,
}: Readonly<NotificationRowsState>): QueryMenuNode[] {
  if (subscription === null || !hasOther) return [];

  return [
    {
      icon: createElement(ArrowRight, { "aria-hidden": "true" }),
      keywords: KEYWORDS,
      label: "Go to your subscribed query",
      note: toRunNote(isOn, days),
      onPress: () => {
        onOpen(subscription.link);
      },
      value: "notifications:open",
    },
  ];
}

/** The rows ticked. */
function listPicked({
  choice,
  isOn,
}: Readonly<UseNotificationChoiceResult>): string[] {
  return [
    ...(isOn ? [NOTIFICATION_ROWS.toggle] : []),
    ...choice.moments.map((moment) => `${NOTIFICATION_ROWS.moment}${moment}`),
    ...(choice.summaryTime === null ? [] : [NOTIFICATION_ROWS.summary]),
  ];
}

/** Every option, in the order they are drawn. */
function listRows(state: Readonly<NotificationRowsState>): QueryMenuNode[] {
  const { chosen, link } = state;
  const { moments } = chosen.choice;

  return [
    ...(chosen.error === undefined
      ? []
      : [
          toContentRow(
            "error",
            "Not changed",
            createElement(
              "span",
              { className: "text-destructive text-xs", role: "alert" },
              chosen.error,
            ),
          ),
        ]),
    ...listOtherRows(state),
    {
      disabled: !chosen.isOn && (link === undefined || chosen.isEmpty),
      keywords: KEYWORDS,
      label: "Notify me of this query",
      note: toToggleNote(state),
      value: NOTIFICATION_ROWS.toggle,
    },
    {
      children: NOTIFICATION_MOMENTS.map(({ label, moment }) => ({
        keywords: KEYWORDS,
        label,
        value: `${NOTIFICATION_ROWS.moment}${moment}`,
      })),
      label: "When an event",
      value: "notifications:moments",
    },
    toSummaryBranch(chosen),
    ...(link === undefined || moments.length === 0
      ? []
      : [
          toContentRow(
            "estimate",
            "How many to expect",
            createElement(NotificationEstimate, {
              className: "text-muted-foreground text-xs",
              link,
              moments,
            }),
          ),
        ]),
    ...listSubscribedRows(state),
    toContentRow("kept", "What is kept", toWords(KEPT_NOTE)),
  ];
}

/** What can be done with the subscription: longer days, and its end. */
function listSubscribedRows({
  chosen,
  days,
  extensions,
  notifications: { isOn, subscription },
  onExtend,
}: Readonly<NotificationRowsState>): QueryMenuNode[] {
  const note = toRunNote(isOn, days);
  const rows: QueryMenuNode[] = [];

  if (extensions.length > 0) {
    rows.push({
      children: extensions.map(({ label, request }) => ({
        keywords: KEYWORDS,
        label: `Extend by ${label}`,
        onPress: () => {
          onExtend(request);
        },
        value: `notifications:extend:${label}`,
      })),
      label: "Extend",
      note,
      value: "notifications:extend",
    });
  }

  // The page's own query has its box for this.
  if (subscription !== null && !chosen.isOn) {
    rows.push({
      keywords: KEYWORDS,
      label: "Turn off your subscribed query",
      note,
      onPress: chosen.turnOff,
      value: "notifications:off",
    });
  }

  return rows;
}

/** Why this browser cannot be notified. */
function listUnavailableRows({
  isLoading,
  isOffered,
  support,
}: Readonly<UseNotificationsResult>): QueryMenuNode[] {
  if (isLoading) return [toContentRow("loading", "Loading…", null)];

  const { label, note } =
    UNAVAILABLE_NOTES[isOffered && support === "install" ? "install" : "none"];

  return [toContentRow("unavailable", label, toWords(note))];
}

/** A row that holds something in place of a box. */
function toContentRow(
  value: string,
  label: string,
  content: ReactNode,
): QueryMenuNode {
  return {
    input: { content, kind: "content" },
    keywords: KEYWORDS,
    label,
    value: `notifications:${value}`,
  };
}

/** The branch, with its options or why there are none. */
function toNotificationsBranch(
  state: Readonly<NotificationRowsState>,
  { isOpen, isReady }: Readonly<{ isOpen: boolean; isReady: boolean }>,
): QueryMenuNode {
  const { hasOther, notifications } = state;
  const isElsewhere = hasOther && notifications.isOn;

  return {
    children: isReady ? listRows(state) : listUnavailableRows(notifications),
    defaultOpen: isOpen,
    icon: createElement(Bell, { "aria-hidden": "true" }),
    label: "Notifications",
    note: isElsewhere
      ? "You are subscribed to another query."
      : "Be notified when this query's events happen, start or end.",
    trailing: notifications.isOn ? "On" : "Off",
    value: "notifications",
  };
}

/** The days a subscription runs, or ran. */
function toRunNote(isOn: boolean, days: string): string {
  return `${isOn ? "Runs" : "Ended, ran"} ${days}.`;
}

/** The daily summary's rows: whether to send one, and at what time. */
function toSummaryBranch({
  choice: { summaryTime, summaryZone },
  setSummaryTime,
  zone,
}: Readonly<UseNotificationChoiceResult>): QueryMenuNode {
  const set = summaryZone ?? zone;

  return {
    children: [
      {
        keywords: KEYWORDS,
        label: "Send a daily summary",
        note: "How long each ongoing event has been going, and how long until it ends. Days with nothing ongoing have none.",
        value: NOTIFICATION_ROWS.summary,
      },
      ...(summaryTime === null
        ? []
        : [
            toContentRow(
              "time",
              "Time",
              createElement(SummaryTime, {
                className: "flex flex-wrap items-center gap-2",
                onTime: setSummaryTime,
                time: summaryTime,
                zone: toZoneName(set),
              }),
            ),
          ]),
      ...(summaryTime === null || set === zone
        ? []
        : [
            {
              keywords: KEYWORDS,
              label: `Use ${toZoneName(zone)} time`,
              note: "The time zone this browser is in now.",
              onPress: () => {
                setSummaryTime(summaryTime);
              },
              value: "notifications:zone",
            },
          ]),
    ],
    label: "Daily summary",
    trailing: summaryTime ?? "Off",
    value: "notifications:daily",
  };
}

/** What ticking the page's query does, or why it cannot be ticked. */
function toToggleNote({
  chosen: { isEmpty, isOn },
  days,
  hasOther,
  link,
}: Readonly<NotificationRowsState>): string {
  if (isOn) return `You are subscribed to this query, ${days}.`;
  if (link === undefined) return "Add a filter besides the dates first.";
  if (isEmpty) return "Choose events or a daily summary first.";
  if (hasOther) {
    return "Replaces your subscribed query.";
  }

  return "Sent to this browser, even with the calendar closed.";
}

/** Muted words of a row. */
function toWords(words: string): ReactNode {
  return createElement(
    "span",
    { className: "text-muted-foreground text-xs" },
    words,
  );
}

/** A zone as a person reads it. */
function toZoneName(zone: string): string {
  return zone.replaceAll("_", " ");
}
