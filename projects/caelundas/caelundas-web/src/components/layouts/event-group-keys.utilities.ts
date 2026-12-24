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
  TagTree,
  TagTreeNode,
} from "../query-bar/components/group-strip/hooks/use-group-query/event-groups.types";

// 🌎 Public Functions

/** Indexes the event group fields: each tag field, over its values, in rank order. */
export function createTagTree(fields: readonly EventGroupField[]): TagTree {
  const state = {
    ancestors: new Map<string, Set<string>>(),
    nodes: new Map<string, TagTreeNode>(),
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
  tags: TagTree,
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
  tags: TagTree,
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
  tags: TagTree,
): Set<string> {
  const closed = new Set<string>();

  for (const tag of event.tags) {
    closed.add(tag.id);

    for (const ancestor of tags.ancestors.get(tag.id) ?? []) {
      closed.add(ancestor);
    }
  }

  return closed;
}

/** Records one tag field and its values, which arrive in rank order. */
function indexFieldTags(
  field: EventGroupField,
  state: {
    ancestors: Map<string, Set<string>>;
    nodes: Map<string, TagTreeNode>;
  },
): void {
  const rootKey = field.id.slice(TAG_FIELD_PREFIX.length);
  const children: string[] = [];

  for (const value of [{ id: rootKey, name: field.label }, ...field.values]) {
    if (value.id !== rootKey) {
      children.push(value.id);
      state.ancestors.set(value.id, new Set([rootKey]));
    }

    state.nodes.set(value.id, {
      children: value.id === rootKey ? children : [],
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
  tags: TagTree,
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
  tags: TagTree,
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
  tags: TagTree,
): string[] {
  const node = tags.nodes.get(entry);

  if (node !== undefined && node.children.length > 0) {
    return readChildrenKeys(event, entry, tags);
  }

  return closeEventTags(event, tags).has(entry) ? [entry] : [];
}

/** Orders matched tag keys by their rank in `tags`, without callback frames. */
function sortTagKeys(keys: readonly string[], tags: TagTree): string[] {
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
