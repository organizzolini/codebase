import { useMemo } from "react";

import { formatCalendarDate } from "../../../components/calendar-display/events-calendar/components/calendar-window/calendar-window.utilities";
import {
  PERIOD_FORMATTERS,
  SIGN_ROOT_NAME,
} from "../../../components/calendar-events/event-query-menu/event-query-menu.constants";
import { TAG_FIELD_PREFIX } from "../../../components/calendar-query/calendar-filters/components/event-filter-model/event-filters.constants";

import { useTagCollect } from "./hooks/use-tag-collect/use-tag-collect";
import { useTagNest } from "./hooks/use-tag-nest/use-tag-nest";

import type { CalendarEventRecord } from "../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { EventQueryTag } from "../../../components/calendar-events/event-query-menu/event-query-menu.types";
import type {
  DerivedPeriodId,
  EventGroupField,
} from "../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { UseQueryMenuResult } from "./use-query-menu.types";

// 🧩 Hook

/**
 * Reads an event's tags and moments as the query menu offers them.
 */
export function useQueryMenu(): UseQueryMenuResult {
  // 🪝 Hooks
  const { collectFieldTagIds, toQueryTag } = useTagCollect();

  const { nestZodiacDimensions } = useTagNest();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * The day of the week, Sunday 0.
     */
    const readLocalWeekday = (date: Date, timeZone: string): number => {
      return new Date(
        `${formatCalendarDate(date, timeZone)}T12:00:00.000Z`,
      ).getUTCDay();
    };
    /**
     * The hour of day, 0 to 23.
     */
    const readLocalHour = (date: Date, timeZone: string): number => {
      return Number(
        new Intl.DateTimeFormat("en-US", {
          hour: "numeric",
          hourCycle: "h23",
          timeZone,
        }).format(date),
      );
    };
    /**
     * The tags an event carries and those above them.
     */
    const listEventTags = (
      event: Readonly<CalendarEventRecord>,
      fields: readonly EventGroupField[],
    ): EventQueryTag[] => {
      const tags: EventQueryTag[] = [];

      for (const field of fields) {
        const ids = field.id.startsWith(TAG_FIELD_PREFIX)
          ? collectFieldTagIds(event, field)
          : undefined;

        if (ids === undefined) {
          continue;
        }

        tags.push({
          branch: field.levels.length > 0,
          field,
          icon: field.icon,
          id: field.id,
          name: field.label,
        });

        const beneath: EventQueryTag[] = [];

        // A tag under several parents is listed once.
        for (const value of field.values) {
          if (ids.delete(value.id)) {
            beneath.push(toQueryTag(field, value));
          }
        }

        tags.push(
          ...(field.label === SIGN_ROOT_NAME
            ? nestZodiacDimensions(beneath)
            : beneath),
        );
      }

      return tags;
    };
    /**
     * How far beneath its tag root a tag sits.
     */
    const getTagDepth = (tag: Readonly<EventQueryTag>): number => {
      return tag.depth ?? tag.value?.depth ?? 0;
    };
    /**
     * Writes a moment's period in a zone as the menu shows it.
     */
    const formatPeriodValue = (
      date: Date,
      timeZone: string,
      period: DerivedPeriodId,
    ): string => {
      return PERIOD_FORMATTERS[period](
        formatCalendarDate(date, timeZone),
        date,
        timeZone,
      );
    };

    return {
      formatPeriodValue,
      getTagDepth,
      listEventTags,
      nestZodiacDimensions,
      readLocalHour,
      readLocalWeekday,
    };
  }, [
    nestZodiacDimensions,
    collectFieldTagIds,
    toQueryTag,
    formatCalendarDate,
  ]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
