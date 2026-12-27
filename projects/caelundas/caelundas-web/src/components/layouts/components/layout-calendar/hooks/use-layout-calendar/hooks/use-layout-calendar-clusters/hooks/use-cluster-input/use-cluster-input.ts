import { useMemo } from "react";

import { listLevelKeys } from "../../../../../../../../../query-bar/hooks/use-group-query/event-group-layouts.utilities";
import { EMPTY_ATTRIBUTE_INDEX } from "../../../../../../../../../query-bar/hooks/use-group-query/event-groups.constants";
import { useEventGroupKeys } from "../../../../../use-layout-calendar-groups/hooks/use-event-group-keys/use-event-group-keys";
import { useEventGroupTime } from "../../../../../use-layout-calendar-groups/hooks/use-event-group-time/use-event-group-time";
import { NO_GROUP } from "../../calendar-clusters.constants";

import type { CalendarEventRecord } from "../../../../../../../../../calendar-frame/events-api.types";
import type { AttributeIndex } from "../../../../../../../../../query-bar/hooks/use-group-query/event-groups.types";
import type { CalendarGroupReference } from "../../../../../../../../hooks/use-pill/calendar-groups.types";
import type { UseEventGroupKeysResult } from "../../../../../use-layout-calendar-groups/hooks/use-event-group-keys/use-event-group-keys.types";
import type { UseEventGroupTimeResult } from "../../../../../use-layout-calendar-groups/hooks/use-event-group-time/use-event-group-time.types";
import type {
  UseClusterInputOptions,
  UseClusterInputResult,
} from "./use-cluster-input.types";

// 🧩 Hook

/**
 * Gives the events to draw, edge blocks among them, and each one's first group.
 */
export function useClusterInput(
  options: Readonly<UseClusterInputOptions>,
): UseClusterInputResult {
  const {
    addEdgeBlocks,
    attributes = EMPTY_ATTRIBUTE_INDEX,
    enabled,
    events,
    firstDay,
    grouping,
    groups,
    lastDay,
    timeZone,
  } = options;

  // 🪝 Hooks
  const { readGroupKeys } = useEventGroupKeys();
  const { formatTimeKey } = useEventGroupTime();

  // 🏗 Setup
  const level = useMemo(() => listLevelKeys(grouping)[0], [grouping]);
  const edges = useMemo(
    () =>
      enabled
        ? addEdgeBlocks(events, { firstDay, lastDay, timeZone })
        : {
            blocks: [],
            kept: events,
            origins: new Map<string, CalendarEventRecord>(),
          },
    [addEdgeBlocks, enabled, events, firstDay, lastDay, timeZone],
  );
  const all = useMemo(
    () => [...edges.kept, ...edges.blocks],
    [edges.blocks, edges.kept],
  );
  const ranks = useMemo(() => {
    const places = new Map<null | string, number>();

    for (const [place, group] of (groups ?? []).entries()) {
      places.set(group.key, place);
    }

    return places;
  }, [groups]);
  const groupOf = useMemo(
    () =>
      (event: CalendarEventRecord): CalendarGroupReference =>
        level === undefined
          ? NO_GROUP
          : readFirstGroup(event, {
              attributes,
              formatTimeKey,
              level,
              ranks,
              readGroupKeys,
            }),
    [level, ranks, attributes, formatTimeKey, readGroupKeys],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { all, edges, groupOf };
}

// 🔏 Private Functions

/**
 * The key earliest in the tree; those it lacks rank last, in the event's own order.
 */
function pickFirstKey(
  keys: readonly string[],
  ranks: ReadonlyMap<null | string, number>,
): string | undefined {
  let first: string | undefined;
  let best = Number.POSITIVE_INFINITY;

  for (const key of keys) {
    const rank = ranks.get(key) ?? ranks.size;

    if (rank < best) {
      first = key;
      best = rank;
    }
  }

  return first;
}

/**
 * The event's group earliest in the tree, derived on the client, or "Other" when it has none.
 */
function readFirstGroup(
  event: CalendarEventRecord,
  context: Readonly<{
    attributes: AttributeIndex;
    formatTimeKey: UseEventGroupTimeResult["formatTimeKey"];
    level: readonly string[];
    ranks: ReadonlyMap<null | string, number>;
    readGroupKeys: UseEventGroupKeysResult["readGroupKeys"];
  }>,
): CalendarGroupReference {
  const { attributes, formatTimeKey, level, ranks, readGroupKeys } = context;
  const attributeNames = new Map<string, string>();

  for (const attribute of event.attributes) {
    attributeNames.set(attribute.id, attribute.name);
  }

  const first = pickFirstKey(readGroupKeys(event, level, attributes), ranks);

  return first === undefined
    ? { id: "/0:", key: null, label: NO_GROUP.label }
    : {
        id: `/0:${first}`,
        key: first,
        label:
          attributes.nodes.get(first)?.label ??
          attributeNames.get(first) ??
          formatTimeKey(first),
      };
}
