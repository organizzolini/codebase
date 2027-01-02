import { useNavigate, useRouter, useSearch } from "@tanstack/react-router";

import { DATE_FIELD, readLinkFiltering } from "@codebase/presentation";

import { formatCalendarDate } from "../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities";
import { calendarSearchSchema } from "../../../use-layout-parameters/hooks/use-layout-query/calendar-search.schemas";
import { NOTIFICATION_ZONE } from "../use-notifications/use-notifications.constants";

import { EXTENSIONS } from "./use-notification-query.constants";

import type { CalendarSearch } from "../../../use-layout-parameters/hooks/use-layout-query/calendar-search.types";
import type {
  NotificationExtension,
  UseNotificationQueryResult,
} from "./use-notification-query.types";

// 🧩 Hook

/**
 * Reads the page's link as a query to be notified of, and rewrites a subscribed one's days.
 */
export function useNotificationQuery(): UseNotificationQueryResult {
  // 🪝 Hooks
  const { parseSearch, stringifySearch } = useRouter().options;
  const navigate = useNavigate({ from: "/" });
  const search = useSearch({ from: "/" });

  // 🏗 Setup
  const toLink = (next: CalendarSearch): string =>
    stringifySearch({ ...next, notifications: undefined });
  const link = toLink(search);
  const filtering = readLinkFiltering(link);

  // 💪 Handlers
  const isCurrent: UseNotificationQueryResult["isCurrent"] = (subscription) =>
    filtering !== undefined &&
    JSON.stringify(readLinkFiltering(subscription.link)) ===
      JSON.stringify(filtering);
  const listExtensions: UseNotificationQueryResult["listExtensions"] = ({
    firstDay,
    lastDay,
    link: subscribed,
    moments,
    summaryTime,
    summaryZone,
  }) => {
    const { data } = calendarSearchSchema.safeParse(parseSearch(subscribed));
    const extensions: NotificationExtension[] = [];

    if (data === undefined || lastDay === null) return extensions;

    const today = formatCalendarDate(new Date(), NOTIFICATION_ZONE);
    // Days gone by notify of nothing, and the table shows a year at most.
    const first = laterDay(firstDay ?? today, today);
    const from = laterDay(lastDay, today);

    for (const { label, months } of EXTENSIONS) {
      // Checked again, as a layout may not draw so many days.
      const next = calendarSearchSchema.safeParse(
        replaceDays(data, [first, addMonths(from, months)]),
      ).data;

      if (next) {
        extensions.push({
          label,
          request: {
            link: toLink(next),
            moments,
            summaryTime,
            summaryZone,
          },
        });
      }
    }

    return extensions;
  };
  const openLink: UseNotificationQueryResult["openLink"] = (
    opened,
    replace = false,
  ) => {
    void navigate({
      replace,
      resetScroll: !replace,
      // Another query may be open by the time the server answers.
      search: (current) =>
        toLink(current) === link
          ? {
              ...calendarSearchSchema.parse(parseSearch(opened)),
              notifications: current.notifications,
            }
          : current,
    });
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    isCurrent,
    link: filtering && link,
    listExtensions,
    openLink,
  };
}

// 🔏 Private Functions

/** The day a number of months on, or that month's last when it is shorter. */
function addMonths(day: string, count: number): string {
  const [year = 0, month = 1, date = 1] = day.split("-").map(Number);
  const length = new Date(Date.UTC(year, month + count, 0)).getUTCDate();

  return new Date(Date.UTC(year, month - 1 + count, Math.min(date, length)))
    .toISOString()
    .slice(0, "YYYY-MM-DD".length);
}

/** The later of two `YYYY-MM-DD` days. */
function laterDay(day: string, other: string): string {
  return day.localeCompare(other) > 0 ? day : other;
}

/** A link's search with other days, its other rules kept. */
function replaceDays(
  search: CalendarSearch,
  days: readonly [string, string],
): unknown {
  return {
    ...search,
    filtering: {
      rules: search.filtering?.rules.map((rule) =>
        rule.field === DATE_FIELD ? { ...rule, values: days } : rule,
      ),
    },
  };
}
