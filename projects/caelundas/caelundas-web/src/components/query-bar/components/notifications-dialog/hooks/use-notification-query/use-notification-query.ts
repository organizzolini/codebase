import { useNavigate, useRouter, useSearch } from "@tanstack/react-router";

import { DATE_FIELD, isRelativePeriod } from "@codebase/presentation";

import {
  listClauses,
  toEventFilterInput,
} from "../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/calendar-events-api.utilities";
import { formatCalendarDate } from "../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities";
import { calendarSearchSchema } from "../../../../hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas";
import { NOTIFICATION_ZONE } from "../../../../hooks/use-notifications/use-notifications.constants";

import { EXTENSIONS } from "./use-notification-query.constants";

import type { FilteringInput } from "../../../../../../graphql/generated/operations";
import type { CalendarSearch } from "../../../../hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.types";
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
  const filtering = toFiltering(search);
  const toLink = (next: CalendarSearch): string =>
    stringifySearch({ ...next, notifications: undefined });

  // 💪 Handlers
  const isCurrent: UseNotificationQueryResult["isCurrent"] = ({ link }) => {
    const subscribed = calendarSearchSchema.safeParse(parseSearch(link));

    return (
      subscribed.success &&
      JSON.stringify(toFiltering(subscribed.data)) === JSON.stringify(filtering)
    );
  };
  const listExtensions: UseNotificationQueryResult["listExtensions"] = ({
    firstDay,
    lastDay,
    link,
    moments,
    summaryTime,
    summaryZone,
  }) => {
    const { data } = calendarSearchSchema.safeParse(parseSearch(link));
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
      const extended = next && toFiltering(next);

      if (extended) {
        extensions.push({
          label,
          request: {
            filtering: extended,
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
  const openLink: UseNotificationQueryResult["openLink"] = (link) => {
    void navigate({
      replace: true,
      resetScroll: false,
      search: {
        ...calendarSearchSchema.parse(parseSearch(link)),
        notifications: "open",
      },
    });
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    filtering,
    isCurrent,
    link: toLink(search),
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

/** A link's filter as the API takes it, its days too unless a word, which never runs out. */
function toFiltering({
  filtering,
}: Readonly<CalendarSearch>): FilteringInput | undefined {
  const clauses = listClauses(toEventFilterInput(filtering?.rules));

  // A day alone would notify of every event there is.
  if (clauses.length === 0) return undefined;

  const days = filtering?.rules.find(({ field }) => field === DATE_FIELD);

  if (
    days !== undefined &&
    !days.values.some((value) => isRelativePeriod(value))
  ) {
    clauses.unshift({
      condition: {
        field: DATE_FIELD,
        operator: "BETWEEN",
        values: [...days.values],
      },
    });
  }

  return { root: { and: clauses } };
}
