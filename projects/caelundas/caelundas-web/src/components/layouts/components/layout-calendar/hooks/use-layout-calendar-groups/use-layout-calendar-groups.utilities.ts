import { TAG_FIELD_PREFIX } from "../../../../../query-bar/components/filter-strip/hooks/use-filter-query/event-filters.constants";
import {
  createTagTree,
  readLevelGroupKeys,
} from "../../../../../query-bar/components/group-strip/hooks/use-group-query/event-group-keys.utilities";
import { formatTimeKey } from "../../../../../query-bar/components/group-strip/hooks/use-group-query/event-group-time.utilities";
import {
  ALL_TAGS_FIELD,
  DEFAULT_GROUP_LABEL,
} from "../../../../../query-bar/components/group-strip/hooks/use-group-query/event-groups.constants";

import {
  NATURAL_COLLATOR,
  NO_GROUP_RANK,
  PATH_SEPARATOR,
} from "./use-layout-calendar-groups.constants";

import type { EventGroupLevelInput } from "../../../../../../graphql/generated/operations";
import type { CalendarEventRecord } from "../../../../../layout-groups-provider/hooks/use-group-levels/events-api.types";
import type {
  EventGroupField,
  EventGroupNode,
  TagTree,
  TagTreeNode,
} from "../../../../../query-bar/components/group-strip/hooks/use-group-query/event-groups.types";
import type {
  KeyedBucket,
  KeyedGroupMeta,
  KeyedGroupsView,
  KeyedParent,
} from "./use-layout-calendar-groups.types";

// 🌎 Public Functions

/**
 * The name of a level's "No …" group: its parent's, over every root's tags; the field's, or the default's.
 */
export function nameKeyless(
  current: EventGroupLevelInput,
  fields: readonly EventGroupField[],
  parentLabel?: string,
): string {
  if (parentLabel !== undefined) {
    return parentLabel;
  }

  if (current.field === ALL_TAGS_FIELD) {
    return DEFAULT_GROUP_LABEL;
  }

  const field = fields.find(({ id }) => id === current.field);
  const parent = field?.nodes.find(({ id }) => id === current.parent);

  return parent?.name ?? field?.label ?? current.field;
}

/**
 * Groups events by their client-derived keys, a level at a time: every keyed group holds an event, else "No …".
 */
export function toKeyedGroups(
  events: readonly CalendarEventRecord[],
  view: Readonly<KeyedGroupsView>,
): EventGroupNode[] {
  const roots: EventGroupNode[] = [];
  const tags = createTagTree(view.fields);
  let parents: KeyedParent[] = [{ children: roots, events, id: "", key: null }];

  // Built a level at a time rather than by recursion, keeping the stack flat however deep the grouping goes.
  for (const [level, current] of view.grouping.entries()) {
    const only =
      view.grouping[level - 1]?.field === current.field
        ? current.parent
        : undefined;
    const metaByEvent = new Map<CalendarEventRecord, KeyedGroupMeta[]>();

    for (const event of events) {
      metaByEvent.set(
        event,
        describeKeys(readLevelGroupKeys(event, current, tags), event, {
          current,
          tags,
        }),
      );
    }

    const next: KeyedParent[] = [];

    for (const parent of parents) {
      // A level that refines one group leaves the others whole.
      if (typeof only === "string" && parent.key !== only) {
        next.push(parent);
      } else {
        next.push(...splitKeyed(parent, { level, metaByEvent, view }));
      }
    }

    parents = next;
  }

  return roots;
}

// 🔏 Private Functions

/**
 * Puts an event in the group of each of its keys; whether it had any.
 */
function addKeyed(
  buckets: Map<string, KeyedBucket>,
  event: CalendarEventRecord,
  keys: readonly KeyedGroupMeta[],
): boolean {
  let hasKey = false;

  for (const meta of keys) {
    const bucket = buckets.get(meta.key) ?? { events: [], key: meta };

    hasKey = true;

    // A tag listed twice for one event still puts the event in the group once.
    if (bucket.events.at(-1) !== event) {
      bucket.events.push(event);
    }

    buckets.set(meta.key, bucket);
  }

  return hasKey;
}

/**
 * Puts an event in the group of each key with a path under `within`; whether it had any.
 */
function addScopedKeyed(
  buckets: Map<string, KeyedBucket>,
  event: CalendarEventRecord,
  at: Readonly<{
    keys: readonly KeyedGroupMeta[];
    within: string;
  }>,
): boolean {
  let hasKey = false;

  for (const meta of at.keys) {
    let matchedPath: string | undefined;

    for (const candidate of meta.paths) {
      if (candidate.startsWith(at.within)) {
        matchedPath = candidate;
        break;
      }
    }

    if (matchedPath === undefined) {
      continue;
    }

    const bucket = buckets.get(meta.key) ?? {
      events: [],
      key: { ...meta, path: matchedPath },
    };

    hasKey = true;

    if (bucket.events.at(-1) !== event) {
      bucket.events.push(event);
    }

    buckets.set(meta.key, bucket);
  }

  return hasKey;
}

/**
 * The events of a parent with a key at a level, each with its group; those with none last, under "No …".
 */
function collectKeyed(
  events: readonly CalendarEventRecord[],
  metaByEvent: ReadonlyMap<CalendarEventRecord, readonly KeyedGroupMeta[]>,
  within: string | undefined,
): KeyedBucket[] {
  const buckets = new Map<string, KeyedBucket>();
  const lacking: CalendarEventRecord[] = [];

  for (const event of events) {
    const keys = metaByEvent.get(event) ?? [];
    const added =
      within === undefined
        ? addKeyed(buckets, event, keys)
        : addScopedKeyed(buckets, event, { keys, within });

    if (!added) {
      lacking.push(event);
    }
  }

  return lacking.length === 0
    ? [...buckets.values()]
    : [...buckets.values(), { events: lacking, key: null }];
}

/**
 * The events colored as the loaded ones are, as they are when nothing colors them.
 */
function colorEvents(
  events: readonly CalendarEventRecord[],
  colorOf: KeyedGroupsView["colorOf"],
): CalendarEventRecord[] {
  const colored: CalendarEventRecord[] = [];

  for (const event of events) {
    colored.push(
      colorOf === undefined ? event : { ...event, color: colorOf(event) },
    );
  }

  return colored;
}

/**
 * Resolves a list of client-derived keys into display metadata.
 */
function describeKeys(
  keys: readonly string[],
  event: CalendarEventRecord,
  context: Readonly<{ current: EventGroupLevelInput; tags: TagTree }>,
): KeyedGroupMeta[] {
  const { current, tags } = context;
  const tagById = indexEventTagPaths(event);
  const resolved: KeyedGroupMeta[] = [];

  for (const key of keys) {
    const node = tags.nodes.get(key);

    if (node !== undefined) {
      resolved.push({
        key,
        label: node.label,
        path: selectNodePath(node, current, tags),
        paths: node.paths,
        rank: node.rank,
      });
      continue;
    }

    const tag = tagById.get(key);
    const firstPath = tag?.paths[0] ?? key;

    resolved.push(
      tag === undefined
        ? { key, label: formatTimeKey(key), path: null, paths: [], rank: key }
        : {
            key,
            label: tag.name,
            path: firstPath,
            paths: tag.paths,
            rank: firstPath,
          },
    );
  }

  return resolved;
}

/**
 * Finds the placement path matching a single-root depth level, or undefined.
 */
function findDepthNodePath(
  node: TagTreeNode,
  current: EventGroupLevelInput,
): string | undefined {
  if (
    !current.field.startsWith(TAG_FIELD_PREFIX) ||
    current.field === ALL_TAGS_FIELD
  ) {
    return undefined;
  }

  const root = current.field.slice(TAG_FIELD_PREFIX.length);

  for (const place of node.places) {
    if (place.root === root && place.depth === current.depth) {
      return place.path;
    }
  }

  return undefined;
}

/**
 * Finds the path on `node` sitting beneath `parentId`, or undefined.
 */
function findParentNodePath(
  node: TagTreeNode,
  parentId: string,
  tags: TagTree,
): string | undefined {
  const parentPath = tags.nodes.get(parentId)?.path;

  if (parentPath === undefined) {
    return undefined;
  }

  const prefix = `${parentPath}${PATH_SEPARATOR}`;

  for (const candidate of node.paths) {
    if (candidate.startsWith(prefix)) {
      return candidate;
    }
  }

  return undefined;
}

/**
 * Where a level splits a parent, by path and label; null when it cannot, as a scoped level under a group with no tag.
 */
function getScope(
  current: EventGroupLevelInput | undefined,
  parent: KeyedParent,
): null | { isScoped: boolean; parentLabel?: string; within?: string } {
  const isScoped =
    current?.field === ALL_TAGS_FIELD && current.depth !== undefined;

  // A level over every root's tags splits a group by the tags beneath its own.
  if (!isScoped) {
    return { isScoped };
  }

  return parent.tagPath === null
    ? null
    : {
        isScoped,
        ...(parent.label === undefined ? {} : { parentLabel: parent.label }),
        ...(parent.tagPath === undefined
          ? {}
          : { within: `${parent.tagPath}${PATH_SEPARATOR}` }),
      };
}

/**
 * Collects every tag appearance path on `event`, grouped by tag id.
 */
function indexEventTagPaths(
  event: CalendarEventRecord,
): Map<string, { name: string; paths: string[] }> {
  const tagById = new Map<string, { name: string; paths: string[] }>();

  for (const tag of event.tags) {
    const existing = tagById.get(tag.id);

    if (existing === undefined) {
      tagById.set(tag.id, { name: tag.name, paths: [tag.path] });
    } else if (!existing.paths.includes(tag.path)) {
      existing.paths.push(tag.path);
    }
  }

  return tagById;
}

/**
 * Adds the made groups to their parent in order, and answers each as the parent of the next level.
 */
function linkKeyed(
  parent: KeyedParent,
  made: readonly { bucket: KeyedBucket; node: EventGroupNode }[],
): KeyedParent[] {
  const next: KeyedParent[] = [];

  for (const { bucket, node } of made) {
    parent.children.push(node);
    next.push({
      children: node.children,
      color: node.color,
      events: bucket.events,
      id: node.id,
      key: node.key,
      label: node.label,
      tagPath: bucket.key?.path ?? null,
    });
  }

  return next;
}

/**
 * The path a group shows: its key's below the root, or its label alone.
 */
function pathKeyed(key: KeyedGroupMeta | null, label: string): string[] {
  return key?.path?.split(PATH_SEPARATOR).slice(1).filter(Boolean) ?? [label];
}

/**
 * Picks the path for `node` matching `current`'s parent or depth scope, else its primary path.
 */
function selectNodePath(
  node: TagTreeNode,
  current: EventGroupLevelInput,
  tags: TagTree,
): string {
  if (typeof current.parent === "string") {
    return findParentNodePath(node, current.parent, tags) ?? node.path;
  }

  if ((current.tags?.length ?? 0) > 0) {
    return node.path;
  }

  if (typeof current.depth === "number") {
    return findDepthNodePath(node, current) ?? node.path;
  }

  return node.path;
}

/**
 * Splits a parent's events into the groups of a level, adding them to the parent; none when the level leaves it whole.
 */
function splitKeyed(
  parent: KeyedParent,
  context: Readonly<{
    level: number;
    metaByEvent: ReadonlyMap<CalendarEventRecord, readonly KeyedGroupMeta[]>;
    view: Readonly<KeyedGroupsView>;
  }>,
): KeyedParent[] {
  const { level, metaByEvent, view } = context;
  const current = view.grouping[level];
  const scope = getScope(current, parent);

  if (current === undefined || scope === null) {
    return [];
  }

  const buckets = collectKeyed(parent.events, metaByEvent, scope.within);

  // A group none of whose events have a tag beneath its own stays whole.
  if (scope.isScoped && buckets[0]?.key === null) {
    return [];
  }

  const name = nameKeyless(current, view.fields, scope.parentLabel);
  const made: { bucket: KeyedBucket; node: EventGroupNode; rank: string }[] =
    [];

  // Loops rather than mapping callbacks keep the call stack shallow.
  for (const bucket of buckets) {
    made.push({
      bucket,
      ...toKeyedNode(bucket, parent, { level, name, view }),
    });
  }

  made.sort((left, right) => NATURAL_COLLATOR.compare(left.rank, right.rank));

  return linkKeyed(parent, made);
}

/**
 * One group of a level: what it reads, its events colored, and what it sorts by.
 */
function toKeyedNode(
  bucket: KeyedBucket,
  parent: KeyedParent,
  at: Readonly<{
    level: number;
    name: string;
    view: Readonly<KeyedGroupsView>;
  }>,
): { node: EventGroupNode; rank: string } {
  const { level, name, view } = at;
  const { key, label, rank } = bucket.key ?? {
    key: null,
    label: `No ${name}`,
    rank: NO_GROUP_RANK,
  };
  const idSuffix = key ?? "";

  return {
    node: {
      children: [],
      color: view.colors?.get(idSuffix) ?? parent.color,
      count: bucket.events.length,
      events: colorEvents(bucket.events, view.colorOf),
      id: `${parent.id}/${String(level)}:${idSuffix}`,
      key,
      label,
      level,
      path: pathKeyed(bucket.key, label),
      rank,
    },
    rank,
  };
}
