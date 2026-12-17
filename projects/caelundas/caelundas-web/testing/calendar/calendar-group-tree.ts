import { KEY_FORMATS_BY_FIELD } from "../../src/components/querying/query-bar/components/group-strip/components/event-group-labels/event-group-labels.constants";
import {
  ALL_TAGS_FIELD,
  DEFAULT_GROUP_LABEL,
} from "../../src/components/querying/query-bar/components/group-strip/components/event-group-model/event-group-fields.constants";
import { NATURAL_COLLATOR } from "../../src/components/querying/query-bar/components/group-strip/components/event-group-order/event-group-order.constants";
import {
  NO_GROUP_RANK,
  PATH_SEPARATOR,
} from "../../src/components/querying/query-bar/components/group-strip/components/event-group-tree/event-group-tree.constants";
import { toMetricInputQuery } from "../../src/components/querying/query-bar/components/query-data/components/data-group-tree/calendar-group-queries.utilities";
import { readGroupTree } from "../../src/components/querying/query-bar/components/query-data/components/data-group-tree/calendar-group-reads.utilities";
import { createEventGroupFields } from "../../src/components/querying/query-bar/components/query-data/components/data-search/calendar-search.utilities";

import type {
  EventGroupField,
  EventGroupNode,
  GroupNodeOption,
} from "../../src/components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type {
  GroupLevelsQuery,
  GroupTree,
  GroupTreeOptions,
} from "../../src/components/querying/query-bar/components/query-data/components/data-group-tree/calendar-group-tree.types";
import type { CalendarEventRecord } from "../../src/components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { LoadedMetrics } from "../../src/components/querying/query-bar/components/query-data/components/data-reads/calendar-metrics.types";
import type { QuerySortLevel } from "../../src/components/querying/query-bar/components/sort-strip/sort-strip.types";
import type {
  EventGroupKeyFieldsFragment,
  EventGroupLevelInput,
  EventsQuery,
  TagRootsQuery,
} from "../../src/graphql/generated/operations";

// 🏷️ Types

/**
 * Events of one group, under the first key that named it.
 */
interface GroupBucket {
  events: CalendarEventRecord[];
  groupKey: EventGroupKeyFieldsFragment | null;
}

/**
 * How a group reads and sorts, apart from the events in it.
 */
interface GroupDescription {
  label: string;
  path: readonly string[];
  rank: string;
}

/**
 * A group split at the next level, with its sub-groups.
 */
interface GroupParent {
  children: EventGroupNode[];
  events: readonly CalendarEventRecord[];
  id: string;
  /**
   * The group's own key: a tag's id for a tag group.
   */
  key?: null | string;
  /**
   * The group's name, which a "No …" group under it takes.
   */
  label?: string;
  /**
   * The tag's full path, none for the top and null for a "No …" group, which has no tag.
   */
  tagPath?: null | string;
}

/**
 * What describes a level's groups: field, name, parent depth, only group.
 */
interface LevelContext {
  field: string;
  fieldLabel: string;
  /**
   * The tag id of the only group this level splits, when it refines the level before it.
   */
  only?: string | undefined;
  /**
   * Whether the level's groups are the tags beneath its parent group's tag, for a level over every root's tags.
   */
  scoped?: boolean;
  /**
   * The names of a tag's path, from beneath the root, that the level's parent already holds.
   */
  skip: number;
}

/**
 * A group, with the rank it sorts among its siblings by.
 */
interface RankedGroupNode {
  node: EventGroupNode;
  rank: string;
  /**
   * The tag's full path, null for a "No …" group.
   */
  tagPath: null | string;
}

// 🌎 Public Functions

/**
 * The groups the events fall in at each level of a grouping, as the API groups them.
 */
export function buildGroupTree(
  found: EventsQuery["events"],
  context: Readonly<{
    facets: TagRootsQuery["tagRoots"];
    levels: readonly EventGroupLevelInput[];
  }>,
): EventGroupNode[] {
  if (context.levels.length === 0) {
    return [];
  }

  const records = found.map((event) => ({
    color: null,
    durationMinutes: event.durationMinutes ?? 0,
    end: new Date(event.end),
    groups: event.groups,
    id: event.id,
    name: event.name ?? "",
    note: event.note,
    start: new Date(event.start),
    tags: event.tags,
    timezone: event.timezone,
  }));

  return groupRecords(
    records,
    context.levels.map((level) => ({
      ...(typeof level.depth === "number" ? { depth: level.depth } : {}),
      field: level.field,
      ...(typeof level.parent === "string" ? { parent: level.parent } : {}),
      tags: [...(level.tags ?? [])],
    })),
    createEventGroupFields(context.facets),
  );
}

/**
 * Reads the tree the load would read for a query from the mocked API; serve the API first.
 */
export async function readCalendarTree(
  query: GroupLevelsQuery,
  options: Readonly<Partial<GroupTreeOptions>> = {},
): Promise<GroupTree> {
  return readGroupTree(query, { isEveryPage: false, open: [], ...options });
}

/**
 * Reads the tree the load would read for a metric layout over the metrics it read; serve the API first.
 */
export async function readMetricTree(
  layout: Readonly<{
    compare: boolean;
    grouping: readonly EventGroupLevelInput[];
    loadedMetrics: LoadedMetrics;
    sort?: readonly QuerySortLevel[] | undefined;
  }>,
  options: Readonly<Partial<GroupTreeOptions>> = {},
): Promise<GroupTree> {
  const { days, readMetrics } = layout.loadedMetrics;

  return readCalendarTree(
    toMetricInputQuery({
      compare: layout.compare,
      days,
      filter: null,
      grouping: layout.grouping,
      readMetrics,
      sort: layout.sort,
    }),
    options,
  );
}

// 🔏 Private Functions

/**
 * Gathers the events of one level into a bucket per key, each event once.
 */
function collectGroups(
  events: readonly CalendarEventRecord[],
  keyLists: readonly (readonly EventGroupKeyFieldsFragment[])[],
): GroupBucket[] {
  const buckets = new Map<string, GroupBucket>();
  const lacking: CalendarEventRecord[] = [];

  for (const [index, event] of events.entries()) {
    const keys = keyLists[index] ?? [];

    // An event with no key at the level goes under its "No …" group.
    if (keys.length === 0) {
      lacking.push(event);
    }

    for (const groupKey of keys) {
      const bucket = buckets.get(groupKey.key) ?? { events: [], groupKey };

      // A tag listed twice for one event, through two of its own tags,
      // still puts the event in the group once.
      if (bucket.events.at(-1) !== event) {
        bucket.events.push(event);
      }

      buckets.set(groupKey.key, bucket);
    }
  }

  return lacking.length === 0
    ? [...buckets.values()]
    : [...buckets.values(), { events: lacking, groupKey: null }];
}

/**
 * Orders text alphanumerically a name at a time along a path, so parents precede children.
 */
function compareRanked(
  { rank: left }: RankedGroupNode,
  { rank: right }: RankedGroupNode,
): number {
  const rightNames = right.split(PATH_SEPARATOR);

  for (const [index, name] of left.split(PATH_SEPARATOR).entries()) {
    const other = rightNames[index];

    if (other === undefined) {
      return 1;
    }

    const result = NATURAL_COLLATOR.compare(name, other);

    if (result !== 0) {
      return result;
    }
  }

  return left.split(PATH_SEPARATOR).length === rightNames.length ? 0 : -1;
}

/**
 * Describes a group for one key: a tag's name and path, a derived value's heading, or the "No …" group.
 */
function describeGroup(
  groupKey: EventGroupKeyFieldsFragment | null,
  context: LevelContext,
  heading: string,
): GroupDescription {
  if (groupKey === null) {
    const label = `No ${context.fieldLabel}`;

    return { label, path: [label], rank: NO_GROUP_RANK };
  }

  if (groupKey.path !== null) {
    return {
      label: groupKey.label ?? groupKey.key,
      path: groupKey.path.split(PATH_SEPARATOR).slice(1 + context.skip),
      rank: groupKey.rank ?? groupKey.path,
    };
  }

  return { label: heading, path: [heading], rank: groupKey.key };
}

/**
 * What describes a level's groups: its field, the name of what it splits, and where in a tag root's tree its parent sits.
 */
function describeLevel(
  previous: EventGroupLevelInput | undefined,
  current: EventGroupLevelInput,
  fields: readonly EventGroupField[],
): LevelContext {
  let field: EventGroupField | undefined;
  let parent: EventGroupField["nodes"][number] | undefined;

  // Loops rather than `find` keep the call stack shallow.
  for (const candidate of fields) {
    if (candidate.id === current.field) {
      field = candidate;
      break;
    }
  }

  for (const node of field?.nodes ?? []) {
    if (node.id === current.parent) {
      parent = node;
      break;
    }
  }

  return {
    field: current.field,
    fieldLabel: nameLevel(field, parent, current),
    only: onlyLevel(previous, current, parent),
    scoped: current.field === ALL_TAGS_FIELD && current.depth !== undefined,
    skip: skipLevel(parent, current),
  };
}

/**
 * Writes a derived group key as a heading reads it; other keys as they are.
 */
function formatDerivedKey(field: string, key: string): string {
  const format = KEY_FORMATS_BY_FIELD.get(field);

  return format === undefined ? key : format(key);
}

/**
 * Groups events into a tree, a level each; an event falls in every group it has a key for.
 */
function groupRecords(
  events: readonly CalendarEventRecord[],
  grouping: readonly EventGroupLevelInput[],
  fields: readonly EventGroupField[],
): EventGroupNode[] {
  const roots: EventGroupNode[] = [];
  // Built a level at a time rather than by recursion, keeping the stack
  // flat however deep the grouping goes.
  let parents: GroupParent[] = [{ children: roots, events, id: "", key: null }];

  for (const [level, groupLevel] of grouping.entries()) {
    const context = describeLevel(grouping[level - 1], groupLevel, fields);
    const next: GroupParent[] = [];

    for (const parent of parents) {
      if (context.only === undefined || parent.key === context.only) {
        // Ordered here rather than where the groups are made, which would
        // put the comparison one frame deeper.
        const split = splitParent(parent, level, context).toSorted(
          compareRanked,
        );

        promoteGroups(split, parent, next);
      } else {
        next.push(parent);
      }
    }

    parents = next;
  }

  return roots;
}

/**
 * The keys each event has at a level, kept to those beneath a tag path when given one.
 */
function listLevelKeys(
  events: readonly CalendarEventRecord[],
  level: number,
  within: string | undefined,
): (readonly EventGroupKeyFieldsFragment[])[] {
  const lists: (readonly EventGroupKeyFieldsFragment[])[] = [];

  // Loops rather than filter callbacks keep the call stacks shallow.
  for (const event of events) {
    const keys: EventGroupKeyFieldsFragment[] = [];

    for (const key of event.groups[level] ?? []) {
      if (within === undefined || key.path?.startsWith(within) === true) {
        keys.push(key);
      }
    }

    lists.push(keys);
  }

  return lists;
}

/**
 * The name a level's "No …" group uses: its parent tag's, its field's, or the field's id; the default's over every root's tags.
 */
function nameLevel(
  field: EventGroupField | undefined,
  parent: GroupNodeOption | undefined,
  current: EventGroupLevelInput,
): string {
  return current.field === ALL_TAGS_FIELD
    ? DEFAULT_GROUP_LABEL
    : (parent?.name ?? field?.label ?? current.field);
}

/**
 * The tag id of the only group a level splits: its parent tag, when it refines the level before it.
 */
function onlyLevel(
  previous: EventGroupLevelInput | undefined,
  current: EventGroupLevelInput,
  parent: GroupNodeOption | undefined,
): string | undefined {
  return previous?.field === current.field && parent !== undefined
    ? (current.parent ?? undefined)
    : undefined;
}

/**
 * Adds the groups of a split to their parent and to the parents of the next level.
 */
function promoteGroups(
  split: readonly RankedGroupNode[],
  parent: GroupParent,
  next: GroupParent[],
): void {
  for (const { node, tagPath } of split) {
    parent.children.push(node);
    next.push({
      children: node.children,
      events: node.events,
      id: node.id,
      key: node.key,
      label: node.label,
      tagPath,
    });
  }
}

/**
 * What a level over every root's tags reads of a parent: its tag path and "No …" name; none without a tag.
 */
function scopeLevel(
  parent: GroupParent,
  context: LevelContext,
): null | { named: LevelContext; within: string | undefined } {
  if (context.scoped !== true) {
    return { named: context, within: undefined };
  }

  if (parent.tagPath === null) {
    return null;
  }

  return {
    named:
      parent.label === undefined
        ? context
        : { ...context, fieldLabel: parent.label },
    within:
      parent.tagPath === undefined
        ? undefined
        : `${parent.tagPath}${PATH_SEPARATOR}`,
  };
}

/**
 * How many names of a tag's path, from beneath the root, the level's parent already holds; the roots keep all theirs.
 */
function skipLevel(
  parent: GroupNodeOption | undefined,
  current: EventGroupLevelInput,
): number {
  return current.field === ALL_TAGS_FIELD
    ? (current.depth ?? 0) - 1
    : (parent?.depth ?? 0);
}

/**
 * Splits one parent's events into the groups of a level, each with the rank it sorts by, in no order yet.
 */
function splitParent(
  parent: GroupParent,
  level: number,
  context: LevelContext,
): RankedGroupNode[] {
  const scope = scopeLevel(parent, context);

  if (scope === null) {
    return [];
  }

  const buckets = collectGroups(
    parent.events,
    listLevelKeys(parent.events, level, scope.within),
  );

  // A group none of whose events have a tag beneath its own stays whole.
  if (context.scoped === true && buckets[0]?.groupKey === null) {
    return [];
  }

  const descriptions: GroupDescription[] = [];

  // Described here rather than by the node builder, so describing a key
  // adds no frame beneath it. A derived key is formatted here too, beside
  // the description rather than beneath it, for the same reason.
  for (const bucket of buckets) {
    const heading = formatDerivedKey(context.field, bucket.groupKey?.key ?? "");

    descriptions.push(describeGroup(bucket.groupKey, scope.named, heading));
  }

  return toGroupNodes(parent, { buckets, descriptions }, level);
}

/**
 * The groups one parent's events fall into at a level, each with the text it
 * is ordered by.
 */
function toGroupNodes(
  parent: GroupParent,
  groups: Readonly<{
    buckets: readonly GroupBucket[];
    descriptions: readonly GroupDescription[];
  }>,
  level: number,
): RankedGroupNode[] {
  const ordered: RankedGroupNode[] = [];

  // A loop rather than a mapping callback, which would count as one more
  // frame on every stack beneath it.
  for (const [index, bucket] of groups.buckets.entries()) {
    const description = groups.descriptions[index];
    const key = bucket.groupKey?.key ?? null;

    if (description === undefined) {
      continue;
    }

    ordered.push({
      node: {
        children: [],
        count: bucket.events.length,
        events: bucket.events,
        id: `${parent.id}/${String(level)}:${key ?? ""}`,
        key,
        label: description.label,
        level,
        path: description.path,
        rank: description.rank,
      },
      rank: description.rank,
      tagPath: bucket.groupKey?.path ?? null,
    });
  }

  return ordered;
}
