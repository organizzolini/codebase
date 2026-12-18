import { TAG_FIELD_PREFIX } from "../../../filter-strip/hooks/use-filter-query/event-filters.constants";

import {
  TAG_KEY_COLLATOR,
  TIME_KEY_FORMATTERS,
  TIME_PERIOD_IDS,
  TIME_PERIOD_READERS,
  TIME_PERIOD_SET,
} from "./event-groups.constants";

import type { EventGroupLevelInput } from "../../../../../../graphql/generated/operations";
import type { CalendarEventRecord } from "../../../../../layout-groups-provider/hooks/use-group-levels/events-api.types";
import type {
  EventGroupField,
  TagTree,
  TagTreeNode,
} from "./event-groups.types";

// 🌎 Public Functions

/**
 * Builds a client `TagTree` from the calendar's event group fields.
 */
export function createTagTree(fields: readonly EventGroupField[]): TagTree {
  const state = {
    ancestors: new Map<string, Set<string>>(),
    children: new Map<string, string[]>(),
    meta: new Map<string, { label: string; path: string; rank: string }>(),
    order: 0,
  };

  for (const field of fields) {
    if (field.id.startsWith(TAG_FIELD_PREFIX)) {
      indexFieldTags(field, state);
    }
  }

  const nodes = new Map<string, TagTreeNode>();

  for (const [key, info] of state.meta) {
    nodes.set(key, {
      children: state.children.get(key) ?? [],
      key,
      label: info.label,
      path: info.path,
      rank: info.rank,
    });
  }

  return { ancestors: state.ancestors, nodes };
}

/**
 * Writes a canonical derived time key as its heading, such as "March 2026" or "3 PM"; other keys as they are.
 */
export function formatTimeKey(key: string): string {
  const edge = key.startsWith("during_")
    ? "during_"
    : key.startsWith("end_")
      ? "end_"
      : "";
  const rest = key.slice(edge.length);
  const separator = rest.indexOf("_");

  if (separator === -1) {
    return key;
  }

  const formatter = TIME_KEY_FORMATTERS[rest.slice(0, separator)];

  return formatter?.(rest.slice(separator + 1), edge) ?? key;
}

/**
 * Computes an event's group keys at a single normalized grouping level.
 */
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
    return readMultiEntries(event, level, tags);
  }

  const normalized = first.replace(/^(end|during)-/u, "$1_");
  const owner = TIME_PERIOD_SET.has(normalized)
    ? normalized
    : ownerOfTimeKey(normalized);

  return owner === undefined
    ? readSingleTagKey(event, first, tags)
    : matchTimeEntry(event, owner, normalized);
}

/**
 * Converts a UI grouping level into its normalized list of group entries.
 */
export function toLevelKeys(level: EventGroupLevelInput): string[] {
  const raw =
    level.tags !== undefined && level.tags !== null && level.tags.length > 0
      ? level.tags
      : [level.parent ?? level.field];
  const entries: string[] = [];

  for (const entry of raw) {
    entries.push(entry.replace(/^tag:/u, "").replace(/^(end|during)-/u, "$1_"));
  }

  return entries;
}

// 🔏 Private Functions

/**
 * Every tag key an event carries directly or through its ancestors in `tags`.
 */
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

/**
 * Records one tag root field and its depth-first values into `state`.
 */
function indexFieldTags(
  field: EventGroupField,
  state: {
    ancestors: Map<string, Set<string>>;
    children: Map<string, string[]>;
    meta: Map<string, { label: string; path: string; rank: string }>;
    order: number;
  },
): void {
  const rootKey = field.id.slice(TAG_FIELD_PREFIX.length);
  const stack: string[] = [rootKey];

  state.meta.set(rootKey, {
    label: field.label,
    path: field.label,
    rank: String(state.order).padStart(6, "0"),
  });
  state.order += 1;
  state.children.set(rootKey, state.children.get(rootKey) ?? []);

  for (const value of field.values) {
    const parentKey = stack[value.depth - 1] ?? rootKey;

    recordTagChild(parentKey, value, state);
    stack.length = value.depth;
    stack.push(value.id);
  }
}

/**
 * Matches a canonical time period or specific time key against one event.
 */
function matchTimeEntry(
  event: CalendarEventRecord,
  owner: string,
  normalized: string,
): string[] {
  const reader = TIME_PERIOD_READERS[owner];

  if (reader === undefined) {
    return [];
  }

  const derived = reader(event);

  if (owner === normalized) {
    return derived;
  }

  return derived.includes(normalized) ? [normalized] : [];
}

/**
 * The canonical time-period id that owns a specific time key, or undefined.
 */
function ownerOfTimeKey(key: string): string | undefined {
  let best: string | undefined;

  for (const id of TIME_PERIOD_IDS) {
    if (
      key.startsWith(`${id}_`) &&
      (best === undefined || id.length > best.length)
    ) {
      best = id;
    }
  }

  return best;
}

/**
 * Resolves a multi-entry level's tag and time matches for one event.
 */
function readMultiEntries(
  event: CalendarEventRecord,
  level: readonly string[],
  tags: TagTree,
): string[] {
  const eventTags = closeEventTags(event, tags);
  const tagKeys = new Set<string>();
  const timeKeys = new Set<string>();

  for (const entry of level) {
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

/**
 * Resolves a single tag entry: direct children for a parent tag, else the leaf tag itself.
 */
function readSingleTagKey(
  event: CalendarEventRecord,
  entry: string,
  tags: TagTree,
): string[] {
  const eventTags = closeEventTags(event, tags);
  const node = tags.nodes.get(entry);

  if (node === undefined || node.children.length === 0) {
    return eventTags.has(entry) ? [entry] : [];
  }

  const matched: string[] = [];

  for (const child of node.children) {
    if (eventTags.has(child)) {
      matched.push(child);
    }
  }

  return sortTagKeys(matched, tags);
}

/**
 * Links one tag value to its parent and records its ancestors and display metadata.
 */
function recordTagChild(
  parentKey: string,
  value: EventGroupField["values"][number],
  state: {
    ancestors: Map<string, Set<string>>;
    children: Map<string, string[]>;
    meta: Map<string, { label: string; path: string; rank: string }>;
    order: number;
  },
): void {
  const siblings = state.children.get(parentKey) ?? [];

  if (!siblings.includes(value.id)) {
    siblings.push(value.id);
    state.children.set(parentKey, siblings);
  }

  const above = state.ancestors.get(value.id) ?? new Set<string>([parentKey]);

  above.add(parentKey);

  for (const ancestor of state.ancestors.get(parentKey) ?? []) {
    above.add(ancestor);
  }

  state.ancestors.set(value.id, above);

  if (!state.meta.has(value.id)) {
    state.meta.set(value.id, {
      label: value.name,
      path: value.path,
      rank: String(state.order).padStart(6, "0"),
    });
    state.order += 1;
  }
}

/**
 * Orders matched tag keys by their natural path in `tags`, without callback frames.
 */
function sortTagKeys(keys: readonly string[], tags: TagTree): string[] {
  const sorted: string[] = [];
  const paths: string[] = [];

  for (const key of keys) {
    const keyPath = tags.nodes.get(key)?.path ?? key;
    let position = sorted.length;

    while (
      position > 0 &&
      TAG_KEY_COLLATOR.compare(String(paths[position - 1]), keyPath) > 0
    ) {
      position -= 1;
    }

    sorted.splice(position, 0, key);
    paths.splice(position, 0, keyPath);
  }

  return sorted;
}
