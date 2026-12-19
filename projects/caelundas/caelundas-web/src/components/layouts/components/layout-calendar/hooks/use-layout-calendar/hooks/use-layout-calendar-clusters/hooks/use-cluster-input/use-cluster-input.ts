import { useMemo } from "react";

import { readLevelGroupKeys } from "../../../../../../../../../query-bar/components/group-strip/hooks/use-group-query/event-group-keys.utilities";
import { formatTimeKey } from "../../../../../../../../../query-bar/components/group-strip/hooks/use-group-query/event-group-time.utilities";
import { EMPTY_TAG_TREE } from "../../../../../../../../../query-bar/components/group-strip/hooks/use-group-query/event-groups.constants";
import { nameKeyless } from "../../../../../use-layout-calendar-groups/use-layout-calendar-groups.utilities";

import type { EventGroupLevelInput } from "../../../../../../../../../../graphql/generated/operations";
import type { CalendarEventRecord } from "../../../../../../../../../layout-groups-provider/hooks/use-group-levels/events-api.types";
import type { TagTree } from "../../../../../../../../../query-bar/components/group-strip/hooks/use-group-query/event-groups.types";
import type { CalendarGroupReference } from "../../../../../../../../hooks/use-pill/calendar-groups.types";
import type {
  UseClusterInputOptions,
  UseClusterInputResult,
} from "./use-cluster-input.types";

// 🧩 Hook

/**
 * Gives the events with edge blocks, and each one's first-level groups, derived on the client.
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
    tags = EMPTY_TAG_TREE,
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
        enabled && level !== undefined
          ? listGroups(event, { keyless, level, tags })
          : [],
    [enabled, keyless, level, tags],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { all, edges, groupsOf };
}

// 🔏 Private Functions

/**
 * The groups of the first level an event falls in, derived on the client, or "No …" when it has none.
 */
function listGroups(
  event: CalendarEventRecord,
  context: Readonly<{
    keyless: string | undefined;
    level: EventGroupLevelInput;
    tags: TagTree;
  }>,
): CalendarGroupReference[] {
  const { keyless, level, tags } = context;
  const tagNames = new Map<string, string>();
  const groups: CalendarGroupReference[] = [];

  for (const tag of event.tags) {
    tagNames.set(tag.id, tag.name);
  }

  // A loop rather than a mapping callback keeps the call stack shallow.
  for (const key of readLevelGroupKeys(event, level, tags)) {
    groups.push({
      id: `/0:${key}`,
      key,
      label:
        tags.nodes.get(key)?.label ?? tagNames.get(key) ?? formatTimeKey(key),
    });
  }

  if (groups.length === 0 && keyless !== undefined) {
    groups.push({ id: "/0:", key: null, label: `No ${keyless}` });
  }

  return groups;
}
