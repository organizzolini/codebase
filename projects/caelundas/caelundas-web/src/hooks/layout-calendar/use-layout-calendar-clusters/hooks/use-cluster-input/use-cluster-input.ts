import { useMemo } from "react";

import { KEY_FORMATS_BY_FIELD } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-labels/event-group-labels.constants";
import { nameKeyless } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-tree/event-group-tree.utilities";

import type { CalendarGroupReference } from "../../../../../components/querying/query-bar/components/query-data/components/data-groups/calendar-groups.types";
import type { CalendarEventRecord } from "../../../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type {
  EventGroupKeyFieldsFragment,
  EventGroupLevelInput,
} from "../../../../../graphql/generated/operations";
import type {
  UseClusterInputOptions,
  UseClusterInputResult,
} from "./use-cluster-input.types";

// 🧩 Hook

/**
 * Gives the events with edge blocks, and each one's first-level groups, as its own `groups` name them.
 */
export function useClusterInput(
  options: Readonly<UseClusterInputOptions>,
): UseClusterInputResult {
  const {
    addEdgeBlocks,
    enabled,
    events,
    fields,
    firstDay,
    grouping,
    lastDay,
    timeZone,
  } = options;

  // 🪝 Hooks

  // 🏗 Setup
  const level = grouping[0];
  const edges = useMemo(
    () =>
      enabled
        ? addEdgeBlocks(events, { firstDay, lastDay, timeZone })
        : { blocks: [], origins: new Map<string, CalendarEventRecord>() },
    [addEdgeBlocks, enabled, events, firstDay, lastDay, timeZone],
  );
  const all = useMemo(
    () => [...events, ...edges.blocks],
    [edges.blocks, events],
  );
  // Named here, not in the callback, which would add a frame to every stack beneath.
  const keyless = level === undefined ? undefined : nameKeyless(level, fields);
  const groupsOf = useMemo(
    () =>
      (event: CalendarEventRecord): readonly CalendarGroupReference[] =>
        enabled ? listGroups(event, level, keyless) : [],
    [enabled, keyless, level],
  );

  // 🎁 Result
  return { all, edges, groupsOf };
}

// 🔏 Private Functions

/**
 * The groups of the first level an event falls in, from its API keys, or "No …" when it has none.
 */
function listGroups(
  event: CalendarEventRecord,
  level: EventGroupLevelInput | undefined,
  keyless: string | undefined,
): CalendarGroupReference[] {
  const groups: CalendarGroupReference[] = [];

  // A loop rather than a mapping callback keeps the call stack shallow.
  for (const key of event.groups[0] ?? []) {
    groups.push({
      id: `/0:${key.key}`,
      key: key.key,
      label: readLabel(key, level?.field),
    });
  }

  if (groups.length === 0 && keyless !== undefined) {
    groups.push({ id: "/0:", key: null, label: `No ${keyless}` });
  }

  return groups;
}

/**
 * A group's name: its label, or its key as a heading of the field reads it.
 */
function readLabel(
  { key, label, path }: Readonly<EventGroupKeyFieldsFragment>,
  field: string | undefined,
): string {
  const format =
    field === undefined ? undefined : KEY_FORMATS_BY_FIELD.get(field);

  return label ?? (path === null ? (format?.(key) ?? key) : key);
}
