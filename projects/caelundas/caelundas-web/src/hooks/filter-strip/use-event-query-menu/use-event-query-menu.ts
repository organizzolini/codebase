import { createElement } from "react";

import {
  PERIOD_FORMATTERS,
  SIGN_ROOT_NAME,
  ZODIAC_DIMENSIONS,
} from "../../../components/events/event-menu/event-menu.constants";
import { TAG_FIELD_PREFIX } from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.constants";
import { TagLead } from "../../../components/tags/tag-lead/tag-lead";
import { useCalendarDays } from "../../query-data/use-calendar-days/use-calendar-days";

import type { EventQueryTag } from "../../../components/events/event-menu/event-menu.types";
import type {
  DerivedPeriodId,
  EventGroupField,
} from "../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { CalendarEventRecord } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { FacetValueFieldsFragment } from "../../../graphql/generated/operations";
import type { UseEventQueryMenuResult } from "./use-event-query-menu.types";

// 🧩 Hook

/**
 * Reads an event's tags and local time for the menu: its tag list and depths, zodiac nesting, and period, hour and weekday values.
 */
export function useEventQueryMenu(): UseEventQueryMenuResult {
  // 🪝 Hooks
  const { formatCalendarDate } = useCalendarDays();

  // 🏗 Setup

  // 💪 Handlers
  /**
   * Writes a moment's period in a zone as the menu shows it, such as "December 2026" or "3 PM".
   */
  function formatPeriodValue(
    date: Date,
    timeZone: string,
    period: DerivedPeriodId,
  ): string {
    return PERIOD_FORMATTERS[period](
      formatCalendarDate(date, timeZone),
      date,
      timeZone,
    );
  }

  /**
   * The day of the week, Sunday 0, an instant falls on within a zone.
   */
  function readLocalWeekday(date: Date, timeZone: string): number {
    return new Date(
      `${formatCalendarDate(date, timeZone)}T12:00:00.000Z`,
    ).getUTCDay();
  }

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    formatPeriodValue,
    getTagDepth,
    listEventTags,
    nestZodiacDimensions,
    readLocalHour,
    readLocalWeekday,
  };
}

// 🔏 Private Functions

/**
 * Adds the tags above the one at an index, those whose depth steps down toward the root.
 */
function addTagsAbove(
  values: readonly FacetValueFieldsFragment[],
  index: number,
  ids: Set<string>,
): void {
  let depth = values[index]?.depth ?? 0;

  for (let above = index - 1; above >= 0; above -= 1) {
    const value = values[above];

    if (value !== undefined && value.depth < depth) {
      ids.add(value.id);
      depth = value.depth;
    }
  }
}

/**
 * The ids of a field's tags the event carries, with the tags above them, or nothing when the event has none of the field.
 */
function collectFieldTagIds(
  event: Readonly<CalendarEventRecord>,
  field: Readonly<EventGroupField>,
): Set<string> | undefined {
  let ids: Set<string> | undefined;

  // Loops rather than callbacks keep the call stacks shallow.
  for (const tag of event.tags) {
    const [root = "", ...beneath] = tag.path.split(" / ");

    if (root === field.label) {
      ids ??= new Set<string>();

      const path = beneath.join(" / ");
      const index = findValueIndex(field.values, tag.id, path);

      if (index !== -1) {
        ids.add(tag.id);
        addTagsAbove(field.values, index, ids);
      }
    }
  }

  return ids;
}

/**
 * The tags drawn one step deeper than they sit in the data.
 */
function deepenTags(tags: readonly EventQueryTag[]): EventQueryTag[] {
  const deeper: EventQueryTag[] = [];

  for (const tag of tags) {
    deeper.push({ ...tag, depth: (tag.value?.depth ?? 0) + 1 });
  }

  return deeper;
}

/**
 * Where a tag sits among a field's values, by id and path; -1 when it is not there.
 */
function findValueIndex(
  values: readonly FacetValueFieldsFragment[],
  id: string,
  path: string,
): number {
  // A loop rather than a callback keeps the call stack shallow.
  for (const [index, value] of values.entries()) {
    if (value.id === id && value.path === path) {
      return index;
    }
  }

  return -1;
}

/**
 * How far beneath its tag root a tag sits; 0 for the root itself.
 */
function getTagDepth(tag: Readonly<EventQueryTag>): number {
  return tag.depth ?? tag.value?.depth ?? 0;
}

/**
 * The tags an event carries and those above them, each tag root first and its tags in tree order.
 */
function listEventTags(
  event: Readonly<CalendarEventRecord>,
  fields: readonly EventGroupField[],
): EventQueryTag[] {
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
}

/**
 * Nests Element, Modality, Polarity and their tags one step inside Zodiac after its signs; without Zodiac, unchanged.
 */
function nestZodiacDimensions(tags: readonly EventQueryTag[]): EventQueryTag[] {
  const kept: EventQueryTag[] = [];
  const moved: EventQueryTag[] = [];
  let zodiacEnd = -1;

  for (const block of splitTagBlocks(tags)) {
    const name = block[0]?.name ?? "";

    if (ZODIAC_DIMENSIONS.includes(name)) {
      moved.push(...deepenTags(block));
    } else {
      kept.push(...block);

      if (name === "Zodiac") {
        zodiacEnd = kept.length;
      }
    }
  }

  return zodiacEnd === -1
    ? [...tags]
    : [...kept.slice(0, zodiacEnd), ...moved, ...kept.slice(zodiacEnd)];
}

/**
 * The hour of day, 0 to 23, an instant falls in within a zone.
 */
function readLocalHour(date: Date, timeZone: string): number {
  return Number(
    new Intl.DateTimeFormat("en-US", {
      hour: "numeric",
      hourCycle: "h23",
      timeZone,
    }).format(date),
  );
}

/**
 * The tags split into blocks, each a tag directly beneath the root with the tags beneath it.
 */
function splitTagBlocks(tags: readonly EventQueryTag[]): EventQueryTag[][] {
  const blocks: EventQueryTag[][] = [];

  for (const tag of tags) {
    const block = blocks.at(-1);

    if (block === undefined || tag.value?.depth === 1) {
      blocks.push([tag]);
    } else {
      block.push(tag);
    }
  }

  return blocks;
}

/**
 * One tag as a menu offers it, with its lead symbol.
 */
function toQueryTag(
  field: EventGroupField,
  value: FacetValueFieldsFragment,
): EventQueryTag {
  return {
    branch: field.nodes.some((node) => node.id === value.id),
    field,
    icon: createElement(TagLead, {
      icon: value.icon ?? undefined,
      id: value.id,
      label: value.name,
    }),
    id: value.id,
    name: value.name,
    value,
  };
}
