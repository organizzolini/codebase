import { useCallback } from "react";

import { listLevelKeys } from "../../../../../../../../../query-bar/hooks/use-group-query/event-group-layouts.utilities";
import { useAttributeIndex } from "../../../../../../hooks/use-layout-calendar-groups/hooks/use-attribute-index/use-attribute-index";
import { useEventGroupKeys } from "../../../../../../hooks/use-layout-calendar-groups/hooks/use-event-group-keys/use-event-group-keys";
import { useEventGroupTime } from "../../../../../../hooks/use-layout-calendar-groups/hooks/use-event-group-time/use-event-group-time";
import {
  NATURAL_COLLATOR,
  NO_GROUP_RANK,
} from "../../../../../../hooks/use-layout-calendar-groups/use-layout-calendar-groups.constants";

import type { CalendarEventRecord } from "../../../../../../../../../calendar-frame/events-api.types";
import type {
  AttributeIndex,
  EventGroupNode,
} from "../../../../../../../../../query-bar/hooks/use-group-query/event-groups.types";
import type {
  KeyedBucket,
  KeyedGroupMeta,
  KeyedGroupsView,
  KeyedParent,
} from "../../../../../../hooks/use-layout-calendar-groups/use-layout-calendar-groups.types";
import type { KeyTools, UseKeyedGroupsResult } from "./use-keyed-groups.types";

// 🧩 Hook

/**
 * Groups events on the client by the keys each carries.
 */
export function useKeyedGroups(): UseKeyedGroupsResult {
  // 🪝 Hooks
  const { createAttributeIndex } = useAttributeIndex();
  const { readGroupKeys } = useEventGroupKeys();
  const { formatTimeKey } = useEventGroupTime();

  // 🏗 Setup
  const toKeyedGroups = useCallback(
    (
      events: readonly CalendarEventRecord[],
      view: Readonly<KeyedGroupsView>,
    ): EventGroupNode[] => {
      const roots: EventGroupNode[] = [];
      const attributes = createAttributeIndex(view.fields);
      let parents: KeyedParent[] = [
        { children: roots, events, id: "", key: null },
      ];

      // Built a level at a time rather than by recursion, keeping the stack flat however deep the grouping goes.
      for (const [level, current] of listLevelKeys(view.grouping).entries()) {
        const metaByEvent = new Map<CalendarEventRecord, KeyedGroupMeta[]>();

        for (const event of events) {
          metaByEvent.set(
            event,
            describeKeys(readGroupKeys(event, current, attributes), event, {
              attributes,
              formatTimeKey,
            }),
          );
        }

        const next: KeyedParent[] = [];

        for (const parent of parents) {
          next.push(...splitKeyed(parent, { level, metaByEvent, view }));
        }

        parents = next;
      }

      return roots;
    },
    [createAttributeIndex, formatTimeKey, readGroupKeys],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { toKeyedGroups };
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
  for (const meta of keys) {
    const bucket = buckets.get(meta.key) ?? { events: [], key: meta };

    bucket.events.push(event);
    buckets.set(meta.key, bucket);
  }

  return keys.length > 0;
}

/**
 * The events of a parent with a key at a level, each with its group; those with none last, under "Other".
 */
function collectKeyed(
  events: readonly CalendarEventRecord[],
  metaByEvent: ReadonlyMap<CalendarEventRecord, readonly KeyedGroupMeta[]>,
): KeyedBucket[] {
  const buckets = new Map<string, KeyedBucket>();
  const lacking: CalendarEventRecord[] = [];

  for (const event of events) {
    const keys = metaByEvent.get(event) ?? [];
    if (!addKeyed(buckets, event, keys)) {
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
  {
    attributes,
    formatTimeKey,
  }: Readonly<Pick<KeyTools, "formatTimeKey"> & { attributes: AttributeIndex }>,
): KeyedGroupMeta[] {
  const names = new Map<string, string>();
  const resolved: KeyedGroupMeta[] = [];

  for (const attribute of event.attributes) {
    names.set(attribute.id, attribute.name);
  }

  for (const key of keys) {
    const node = attributes.nodes.get(key);

    resolved.push(
      node === undefined
        ? { key, label: names.get(key) ?? formatTimeKey(key), rank: key }
        : { key, label: node.label, rank: node.rank },
    );
  }

  return resolved;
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
    });
  }

  return next;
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
  const buckets = collectKeyed(parent.events, metaByEvent);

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
