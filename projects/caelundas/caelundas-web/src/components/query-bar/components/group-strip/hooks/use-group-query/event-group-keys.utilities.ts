import { TAG_FIELD_PREFIX } from "../../../filter-strip/hooks/use-filter-query/event-filters.constants";

import { matchTimeEntry, ownerOfTimeKey } from "./event-group-time.utilities";
import { TAG_KEY_COLLATOR, TIME_PERIOD_SET } from "./event-groups.constants";

import type { EventGroupLevelInput } from "../../../../../../graphql/generated/operations";
import type { CalendarEventRecord } from "../../../../../layout-groups-provider/hooks/use-group-levels/events-api.types";
import type {
  EventGroupField,
  TagTree,
  TagTreeNode,
  TagTreePlace,
} from "./event-groups.types";

// 🌎 Public Functions

/**
 * Builds a client `TagTree` from the calendar's event group fields.
 */
export function createTagTree(fields: readonly EventGroupField[]): TagTree {
  const state = {
    ancestors: new Map<string, Set<string>>(),
    children: new Map<string, string[]>(),
    meta: new Map<string, { label: string; places: TagTreePlace[] }>(),
    order: 0,
  };

  for (const field of fields) {
    if (field.id.startsWith(TAG_FIELD_PREFIX)) {
      indexFieldTags(field, state);
    }
  }

  const nodes = new Map<string, TagTreeNode>();

  for (const [key, info] of state.meta) {
    const ordered = orderPlaces(info.places);
    const primary = ordered[0];
    const paths: string[] = [];

    for (const place of ordered) {
      paths.push(place.path);
    }

    if (primary !== undefined) {
      nodes.set(key, {
        children: state.children.get(key) ?? [],
        key,
        label: info.label,
        path: primary.path,
        paths,
        places: ordered,
        rank: primary.rank,
      });
    }
  }

  return { ancestors: state.ancestors, nodes };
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

/**
 * Computes an event's group keys for a UI grouping level, preserving depth and explicit picks.
 */
export function readLevelGroupKeys(
  event: CalendarEventRecord,
  level: EventGroupLevelInput,
  tags: TagTree,
): string[] {
  if (typeof level.parent === "string" && level.parent !== "") {
    return readChildrenKeys(event, level.parent, tags);
  }

  const picked = level.tags ?? [];

  if (picked.length > 0) {
    return readNamedEntries(event, picked, tags);
  }

  if (level.field.startsWith(TAG_FIELD_PREFIX)) {
    return readTagsByDepth(
      event,
      {
        depth: level.depth,
        root: level.field.slice(TAG_FIELD_PREFIX.length),
      },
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
 * Finds the lowest-rank placement matching `root` at `depth`, or undefined.
 */
function findExactPlace(
  places: readonly TagTreePlace[],
  root: string,
  depth: number,
): TagTreePlace | undefined {
  let best: TagTreePlace | undefined;

  for (const place of places) {
    if (
      place.root === root &&
      place.depth === depth &&
      (best === undefined || place.rank < best.rank)
    ) {
      best = place;
    }
  }

  return best;
}

/**
 * Finds the lowest-rank placement matching `root` strictly above `depth`, or undefined.
 */
function findShallowerPlace(
  places: readonly TagTreePlace[],
  root: string,
  depth: number,
): TagTreePlace | undefined {
  let best: TagTreePlace | undefined;

  for (const place of places) {
    if (
      place.root === root &&
      place.depth > 0 &&
      place.depth < depth &&
      (best === undefined || place.rank < best.rank)
    ) {
      best = place;
    }
  }

  return best;
}

/**
 * Records one tag root field and its depth-first values into `state`.
 */
function indexFieldTags(
  field: EventGroupField,
  state: {
    ancestors: Map<string, Set<string>>;
    children: Map<string, string[]>;
    meta: Map<string, { label: string; places: TagTreePlace[] }>;
    order: number;
  },
): void {
  const rootKey = field.id.slice(TAG_FIELD_PREFIX.length);
  const rootPrefix = `${field.label} / `;
  const stack: string[] = [rootKey];

  recordTagPlace(
    state.meta,
    { id: rootKey, name: field.label },
    {
      depth: 0,
      path: field.label,
      rank: String(state.order).padStart(6, "0"),
      root: rootKey,
    },
  );
  state.order += 1;
  state.children.set(rootKey, state.children.get(rootKey) ?? []);

  for (const value of field.values) {
    const parentKey = stack[value.depth - 1] ?? rootKey;
    const fullPath =
      value.path === field.label || value.path.startsWith(rootPrefix)
        ? value.path
        : `${rootPrefix}${value.path}`;

    linkTagChild(parentKey, value.id, state);
    recordTagPlace(state.meta, value, {
      depth: value.depth,
      path: fullPath,
      rank: String(state.order).padStart(6, "0"),
      root: rootKey,
    });
    state.order += 1;
    stack.length = value.depth;
    stack.push(value.id);
  }
}

/**
 * Inserts a tag key into parallel sorted arrays by natural path order.
 */
function insertSortedTag(
  bucket: { keys: string[]; paths: string[] },
  key: string,
  keyPath: string,
): void {
  let position = bucket.keys.length;

  while (
    position > 0 &&
    TAG_KEY_COLLATOR.compare(String(bucket.paths[position - 1]), keyPath) > 0
  ) {
    position -= 1;
  }

  bucket.keys.splice(position, 0, key);
  bucket.paths.splice(position, 0, keyPath);
}

/**
 * Whether no direct tag on `event` sits beneath `id` in `tags`.
 */
function isEventLeafTag(
  id: string,
  event: CalendarEventRecord,
  tags: TagTree,
): boolean {
  for (const direct of event.tags) {
    if (direct.id !== id && tags.ancestors.get(direct.id)?.has(id) === true) {
      return false;
    }
  }

  return true;
}

/**
 * Links a child tag key under its parent and updates its ancestor closure.
 */
function linkTagChild(
  parentKey: string,
  childKey: string,
  state: {
    ancestors: Map<string, Set<string>>;
    children: Map<string, string[]>;
  },
): void {
  const siblings = state.children.get(parentKey) ?? [];

  if (!siblings.includes(childKey)) {
    siblings.push(childKey);
    state.children.set(parentKey, siblings);
  }

  const above = state.ancestors.get(childKey) ?? new Set<string>([parentKey]);

  above.add(parentKey);

  for (const ancestor of state.ancestors.get(parentKey) ?? []) {
    above.add(ancestor);
  }

  state.ancestors.set(childKey, above);
}

/**
 * Orders a tag's placements shallowest-first, breaking ties by rank.
 */
function orderPlaces(places: readonly TagTreePlace[]): TagTreePlace[] {
  const ordered: TagTreePlace[] = [];

  for (const place of places) {
    let position = ordered.length;

    while (position > 0) {
      const previous = ordered[position - 1];

      if (
        previous === undefined ||
        previous.depth < place.depth ||
        (previous.depth === place.depth && previous.rank <= place.rank)
      ) {
        break;
      }

      position -= 1;
    }

    ordered.splice(position, 0, place);
  }

  return ordered;
}

/**
 * Resolves the direct children of `parentKey` that an event carries.
 */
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

  return sortTagKeys(matched, tags);
}

/**
 * Resolves explicit tag and time picks for one event without expanding parent tags.
 */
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

/**
 * Resolves a single tag entry: direct children for a parent tag, else the leaf tag itself.
 */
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

/**
 * Resolves an event's tags at `depth` beneath `root`, with shallower-leaf fallback.
 */
function readTagsByDepth(
  event: CalendarEventRecord,
  target: Readonly<{ depth: null | number | undefined; root: string }>,
  tags: TagTree,
): string[] {
  const depth = target.depth ?? 1;
  const eventTags = closeEventTags(event, tags);
  const bucket = { keys: [] as string[], paths: [] as string[] };

  for (const id of eventTags) {
    const node = tags.nodes.get(id);

    if (node === undefined) {
      continue;
    }

    const chosen =
      findExactPlace(node.places, target.root, depth) ??
      (isEventLeafTag(id, event, tags)
        ? findShallowerPlace(node.places, target.root, depth)
        : undefined);

    if (chosen !== undefined) {
      insertSortedTag(bucket, id, chosen.path);
    }
  }

  return bucket.keys;
}

/**
 * Appends a deduplicated placement onto a tag's metadata entry.
 */
function recordTagPlace(
  meta: Map<string, { label: string; places: TagTreePlace[] }>,
  value: Readonly<{ id: string; name: string }>,
  place: TagTreePlace,
): void {
  const existing = meta.get(value.id);

  if (existing === undefined) {
    meta.set(value.id, { label: value.name, places: [place] });

    return;
  }

  for (const previous of existing.places) {
    if (previous.path === place.path) {
      return;
    }
  }

  existing.places.push(place);
}

/**
 * Orders matched tag keys by their natural full path in `tags`, without callback frames.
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
