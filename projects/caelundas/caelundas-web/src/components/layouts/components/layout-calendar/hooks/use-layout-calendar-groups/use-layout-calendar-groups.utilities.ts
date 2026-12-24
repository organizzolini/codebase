import { PATH_SEPARATOR } from "../../../../../calendar-frame/events-api.constants";
import {
  defaultGroup,
  isDefaultGroup,
} from "../../../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";
import {
  createTagTree,
  readGroupKeys,
} from "../../../../event-group-keys.utilities";

import { formatTimeKey } from "./event-group-time.utilities";
import {
  NATURAL_COLLATOR,
  NO_GROUP_RANK,
} from "./use-layout-calendar-groups.constants";

import type { CalendarEventRecord } from "../../../../../calendar-frame/events-api.types";
import type {
  EventGroupNode,
  TagTree,
} from "../../../../../query-bar/hooks/use-group-query/event-groups.types";
import type {
  KeyedBucket,
  KeyedGroupMeta,
  KeyedGroupsView,
  KeyedParent,
} from "./use-layout-calendar-groups.types";

// 🌎 Public Functions

/**
 * Groups events by their client-derived keys, a level at a time: every keyed group holds an event, else "Other".
 */
export function toKeyedGroups(
  events: readonly CalendarEventRecord[],
  view: Readonly<KeyedGroupsView>,
): EventGroupNode[] {
  const roots: EventGroupNode[] = [];
  const tags = createTagTree(view.fields);
  const isDefault = isDefaultGroup(view.grouping, defaultGroup(view.fields));
  let parents: KeyedParent[] = [{ children: roots, events, id: "", key: null }];

  // Built a level at a time rather than by recursion, keeping the stack flat however deep the grouping goes.
  for (const [level, current] of view.grouping.entries()) {
    const only = isDefault
      ? undefined
      : findRefined(view.grouping[level - 1], current, tags);
    const metaByEvent = new Map<CalendarEventRecord, KeyedGroupMeta[]>();

    for (const event of events) {
      metaByEvent.set(
        event,
        describeKeys(readGroupKeys(event, current, tags), event, tags),
      );
    }

    const next: KeyedParent[] = [];

    for (const parent of parents) {
      // A level that refines one group leaves the others whole.
      if (only !== undefined && parent.key !== only) {
        next.push(parent);
      } else {
        next.push(
          ...splitKeyed(parent, { isDefault, level, metaByEvent, view }),
        );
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
 * The events of a parent with a key at a level, each with its group; those with none last, under "Other".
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
  tags: TagTree,
): KeyedGroupMeta[] {
  const tagById = indexEventTagPaths(event);
  const resolved: KeyedGroupMeta[] = [];

  for (const key of keys) {
    const node = tags.nodes.get(key);

    if (node !== undefined) {
      resolved.push({
        key,
        label: node.label,
        path: node.path,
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
 * The one group a level refines, so leaving the rest whole: its single tag, beneath a root the level above groups by.
 */
function findRefined(
  above: readonly string[] | undefined,
  current: readonly string[],
  tags: TagTree,
): string | undefined {
  const [only, ...rest] = current;
  const places = tags.nodes.get(only ?? "")?.places ?? [];

  if (only === undefined || rest.length > 0) return undefined;

  return listRoots(above ?? [], tags).some((root) =>
    places.some((own) => own.depth > 0 && own.root === root),
  )
    ? only
    : undefined;
}

/**
 * Where a level splits a parent by path; null when it cannot, as a scoped level under a group with no tag.
 */
function getScope(
  isScoped: boolean,
  parent: KeyedParent,
): null | { isScoped: boolean; within?: string } {
  if (!isScoped) {
    return { isScoped };
  }

  return parent.tagPath === null
    ? null
    : {
        isScoped,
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
      tagPath: bucket.key?.path ?? null,
    });
  }

  return next;
}

/** The tag roots a level's slugs sit under. */
function listRoots(level: readonly string[], tags: TagTree): string[] {
  return level.flatMap((slug) =>
    (tags.nodes.get(slug)?.places ?? []).map((place) => place.root),
  );
}

/**
 * Splits a parent's events into the groups of a level, adding them to the parent; none when the level leaves it whole.
 */
function splitKeyed(
  parent: KeyedParent,
  context: Readonly<{
    isDefault: boolean;
    level: number;
    metaByEvent: ReadonlyMap<CalendarEventRecord, readonly KeyedGroupMeta[]>;
    view: Readonly<KeyedGroupsView>;
  }>,
): KeyedParent[] {
  const { isDefault, level, metaByEvent, view } = context;
  const current = view.grouping[level];
  // The default's deeper levels hold every root's tags, so each splits a group by those beneath its own.
  const scope = getScope(isDefault && level > 0, parent);

  if (current === undefined || scope === null) {
    return [];
  }

  const buckets = collectKeyed(parent.events, metaByEvent, scope.within);

  // A group none of whose events have a tag beneath its own stays whole.
  if (scope.isScoped && buckets[0]?.key === null) {
    return [];
  }

  const made: { bucket: KeyedBucket; node: EventGroupNode; rank: string }[] =
    [];

  // Loops rather than mapping callbacks keep the call stack shallow.
  for (const bucket of buckets) {
    made.push({
      bucket,
      ...toKeyedNode(bucket, parent, { level, view }),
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
    view: Readonly<KeyedGroupsView>;
  }>,
): { node: EventGroupNode; rank: string } {
  const { level, view } = at;
  const { key, label, rank } = bucket.key ?? {
    key: null,
    label: "Other",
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
      rank,
    },
    rank,
  };
}
