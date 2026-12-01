import { createElement } from "react";

import { formatDuration } from "../../../../calendar-display/events-calendar/components/calendar-format/calendar-format.utilities";
import { formatCalendarDate } from "../../../../calendar-display/events-calendar/components/calendar-window/calendar-window.utilities";
import { NUMERIC_TAG_NAME } from "../../../../calendar-query/calendar-filters/components/event-filter-model/event-filter-fields.constants";
import {
  DERIVED_FIELD_IDS,
  DERIVED_OPERATORS,
  NUMBER_OPERATORS,
  TAG_OPERATORS,
  WEEKDAYS,
} from "../../../../calendar-query/calendar-filters/components/event-filter-model/event-filters.constants";
import { TagIcon } from "../../../../calendar-query/tag-icon/tag-icon";
import {
  readLocalHour,
  readLocalWeekday,
} from "../../event-query-menu.utilities";

import { isPickOn, togglePick } from "./event-query-filter-rules.utilities";
import { buildTagItems } from "./event-query-tags.utilities";

import type { CalendarEventRecord } from "../../../../calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type {
  EventQueryItem,
  EventQueryPick,
  EventQuerySections,
  EventQueryTag,
  EventQueryValue,
} from "../../event-query-menu.types";

// 🔏 Private Functions

/**
 * The Filter by choices of an event: its tags below a root, and the timings the filter fields can hold; one adds its rule, merges into the tag root's, or removes it.
 */
export function buildFilterSections(
  event: Readonly<CalendarEventRecord>,
  query: Readonly<EventQueryValue>,
): EventQuerySections {
  const { filter, onFilterChange } = query;

  const sections: EventQuerySections = {
    tags: buildTagItems(event, query.fields, {
      describe: (tag) => {
        const pick = toTagPick(tag);

        return {
          checked: isPickOn(filter, pick),
          id: tag.id,
          onSelect: () => {
            onFilterChange(togglePick(filter, pick));
          },
        };
      },
      isEnabled: isTagFilterable,
    }),
    timings: [],
  };

  for (const timing of listTimingPicks(event)) {
    const item: EventQueryItem = {
      checked: isPickOn(filter, timing.pick),
      detail: timing.detail,
      icon: createElement(TagIcon, { name: timing.icon }),
      id: timing.id,
      label: timing.label,
      onSelect: () => {
        onFilterChange(togglePick(filter, timing.pick));
      },
    };

    sections.timings.push(item);
  }

  return sections;
}

// 🌎 Public Functions

/**
 * Whether a filter takes the tag: a tag the event carries that the Filter menu offers and is no number; a root is only a folder.
 */
export function isTagFilterable(tag: Readonly<EventQueryTag>): boolean {
  return (
    tag.value !== undefined &&
    tag.value.isFilterable !== false &&
    !tag.field.values.every((candidate) =>
      NUMERIC_TAG_NAME.test(candidate.name),
    )
  );
}

/**
 * The timing rules an event can be filtered to: the days it overlaps, its start's weekday and hour, and its duration; the other periods have no filter field.
 */
function listTimingPicks(event: Readonly<CalendarEventRecord>): {
  detail: string;
  icon: string;
  id: string;
  label: string;
  pick: EventQueryPick;
}[] {
  const zone = event.timezone;
  const startDay = formatCalendarDate(event.start, zone);
  const endDay = formatCalendarDate(event.end, zone);
  const weekday = readLocalWeekday(event.start, zone);
  const hour = readLocalHour(event.start, zone);
  const range = (day: string): EventQueryPick => ({
    fieldId: DERIVED_FIELD_IDS.date,
    multi: false,
    operator: DERIVED_OPERATORS.between,
    value: [day, day],
  });
  const picks = [
    {
      detail: startDay,
      icon: "calendar-1",
      id: "start-day",
      label: "Start · Day",
      pick: range(startDay),
    },
  ];

  if (endDay !== startDay) {
    picks.push({
      detail: endDay,
      icon: "calendar-1",
      id: "end-day",
      label: "End · Day",
      pick: range(endDay),
    });
  }

  picks.push(
    {
      detail: WEEKDAYS[weekday]?.[0] ?? String(weekday),
      icon: "calendar-check",
      id: "start-weekday",
      label: "Start · Weekday",
      pick: {
        fieldId: DERIVED_FIELD_IDS.weekday,
        multi: true,
        operator: DERIVED_OPERATORS.isAnyOf,
        value: String(weekday),
      },
    },
    {
      detail: `${String(hour)}:00`,
      icon: "clock",
      id: "start-hour",
      label: "Start · Hour",
      pick: {
        fieldId: DERIVED_FIELD_IDS.hour,
        multi: false,
        operator: NUMBER_OPERATORS.eq,
        value: hour,
      },
    },
    {
      detail: formatDuration(event.durationMinutes),
      icon: "hourglass",
      id: "duration",
      label: "Duration",
      pick: {
        fieldId: DERIVED_FIELD_IDS.durationMinutes,
        multi: false,
        operator: NUMBER_OPERATORS.eq,
        value: event.durationMinutes,
      },
    },
  );

  return picks;
}

/**
 * The rule that adds the tag to its root's values.
 */
function toTagPick(tag: Readonly<EventQueryTag>): EventQueryPick {
  return {
    fieldId: tag.field.id,
    multi: true,
    operator: TAG_OPERATORS.isAnyOf,
    value: tag.id,
  };
}
