import { TAG_FIELD_PREFIX } from "../query-bar/components/filter-strip/hooks/use-filter-query/event-filters.constants";
import { TIME_PERIOD_SET } from "../query-bar/components/group-strip/hooks/use-group-query/event-groups.constants";

import {
  matchTimeEntry,
  ownerOfTimeKey,
} from "./components/layout-calendar/hooks/use-layout-calendar-groups/event-group-time.utilities";

import type {
  CalendarEventRecord,
  EventGroupLevelInput,
} from "../calendar-frame/events-api.types";
import type {
  EventGroupField,
  TagIndex,
  TagIndexNode,
} from "../query-bar/components/group-strip/hooks/use-group-query/event-groups.types";

// 🌎 Public Functions

/** Indexes the event group fields: each tag field, over its values, in rank order. */
export function createTagIndex(fields: readonly EventGroupField[]): TagIndex {
  const state = {
    fieldByValue: new Map<string, string>(),
    nodes: new Map<string, TagIndexNode>(),
  };

  for (const field of fields) {
    if (field.id.startsWith(TAG_FIELD_PREFIX)) {
      indexFieldTags(field, state);
    }
  }

  return state;
}

/** Computes an event's group keys at a single normalized grouping level. */
export function readGroupKeys(
  event: CalendarEventRecord,
  level: readonly string[],
  tags: TagIndex,
): string[] {
  const [first] = level;

  if (first === undefined) {
    return [];
  }

  if (level.length > 1) {
    return readNamedEntries(event, level, tags);
  }

  if (tags.nodes.has(first)) {
    return readSingleTagKey(event, first, tags);
  }

  const normalized = first.replace(/^(end|during)-/u, "$1_");
  const owner = TIME_PERIOD_SET.has(normalized)
    ? normalized
    : ownerOfTimeKey(normalized);

  return owner === undefined
    ? readSingleTagKey(event, first, tags)
    : matchTimeEntry(event, owner, normalized);
}

/** Computes an event's group keys for a UI grouping level: its picks, else every value of its field. */
export function readLevelGroupKeys(
  event: CalendarEventRecord,
  level: EventGroupLevelInput,
  tags: TagIndex,
): string[] {
  const picked = level.tags ?? [];

  if (picked.length > 0) {
    return readNamedEntries(event, picked, tags);
  }

  if (level.field.startsWith(TAG_FIELD_PREFIX)) {
    return readChildrenKeys(
      event,
      level.field.slice(TAG_FIELD_PREFIX.length),
      tags,
    );
  }

  const normalized = level.field.replace(/^(end|during)-/u, "$1_");
  const owner = TIME_PERIOD_SET.has(normalized)
    ? normalized
    : ownerOfTimeKey(normalized);

  return owner === undefined ? [] : matchTimeEntry(event, owner, normalized);
}

// 🔏 Private Functions

/** Every tag key an event carries, and the field of each value. */
function closeEventTags(
  event: CalendarEventRecord,
  tags: TagIndex,
): Set<string> {
  const closed = new Set<string>();

  for (const tag of event.tags) {
    closed.add(tag.id);

    const field = tags.fieldByValue.get(tag.id);

    if (field !== undefined) {
      closed.add(field);
    }
  }

  return closed;
}

/** Records one tag field and its values, which arrive in rank order. */
function indexFieldTags(
  field: EventGroupField,
  state: {
    fieldByValue: Map<string, string>;
    nodes: Map<string, TagIndexNode>;
  },
): void {
  const fieldKey = field.id.slice(TAG_FIELD_PREFIX.length);
  const children: string[] = [];

  for (const value of [{ id: fieldKey, name: field.label }, ...field.values]) {
    if (value.id !== fieldKey) {
      children.push(value.id);
      state.fieldByValue.set(value.id, fieldKey);
    }

    state.nodes.set(value.id, {
      children: value.id === fieldKey ? children : [],
      key: value.id,
      label: value.name,
      rank: String(state.nodes.size).padStart(6, "0"),
    });
  }
}

/** The values of a field that an event carries, in rank order. */
function readChildrenKeys(
  event: CalendarEventRecord,
  parentKey: string,
  tags: TagIndex,
): string[] {
  const node = tags.nodes.get(parentKey);

  if (node === undefined || node.children.length === 0) {
    return [];
  }

  const eventTags = closeEventTags(event, tags);
  const matched: string[] = [];

  for (const child of node.children) {
    if (eventTags.has(child)) {
      matched.push(child);
    }
  }

  return matched;
}

/** Resolves explicit tag and time picks for one event without expanding a field. */
function readNamedEntries(
  event: CalendarEventRecord,
  entries: readonly string[],
  tags: TagIndex,
): string[] {
  const eventTags = closeEventTags(event, tags);
  const tagKeys = new Set<string>();
  const timeKeys = new Set<string>();

  for (const rawEntry of entries) {
    const entry = rawEntry.replace(/^tag:/u, "");

    if (tags.nodes.has(entry)) {
      if (eventTags.has(entry)) {
        tagKeys.add(entry);
      }

      continue;
    }

    const normalized = entry.replace(/^(end|during)-/u, "$1_");
    const owner = TIME_PERIOD_SET.has(normalized)
      ? normalized
      : ownerOfTimeKey(normalized);

    if (owner !== undefined) {
      for (const matched of matchTimeEntry(event, owner, normalized)) {
        timeKeys.add(matched);
      }
    } else if (eventTags.has(entry)) {
      tagKeys.add(entry);
    }
  }

  return [...sortTagKeys([...tagKeys], tags), ...timeKeys];
}

/** Resolves a single tag entry: a field's values, else the value itself. */
function readSingleTagKey(
  event: CalendarEventRecord,
  entry: string,
  tags: TagIndex,
): string[] {
  const node = tags.nodes.get(entry);

  if (node !== undefined && node.children.length > 0) {
    return readChildrenKeys(event, entry, tags);
  }

  return closeEventTags(event, tags).has(entry) ? [entry] : [];
}

/** Orders matched tag keys by their rank in `tags`, without callback frames. */
function sortTagKeys(keys: readonly string[], tags: TagIndex): string[] {
  const sorted: string[] = [];
  const ranks: string[] = [];

  for (const key of keys) {
    const rank = tags.nodes.get(key)?.rank ?? key;
    let position = sorted.length;

    while (position > 0 && String(ranks[position - 1]) > rank) {
      position -= 1;
    }

    sorted.splice(position, 0, key);
    ranks.splice(position, 0, rank);
  }

  return sorted;
}
