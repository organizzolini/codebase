import { NATURAL_COLLATOR } from "../../../../../../../layouts/components/layout-calendar/hooks/use-layout-calendar-groups/use-layout-calendar-groups.constants";

import {
  readColumnCountsEntry,
  readEventCounts,
} from "./calendar-events-api.utilities";

import type {
  CalendarEventsRead,
  CalendarGroupRead,
  GroupNodeRead,
  GroupPageRead,
  MetricValue,
} from "../../../../../../../calendar-frame/events-api.types";
import type { GroupLevelsQuery } from "./hooks/use-group-level-store/calendar-group-tree.types";

// 🌎 Public Functions

/** Builds an empty-side metric fallback map: 0 for every `zeroIfEmpty` slug. */
export function createEmptyMetricMap(
  extras: GroupLevelsQuery["extras"],
): Map<string, null | number> {
  const values = new Map<string, null | number>();

  for (const slug of extras?.zeroIfEmpty ?? ["events"]) {
    values.set(slug, 0);
  }

  return values;
}

/** Maps one level's answer, and the previous period's when compared, into its page of groups. */
export function toGroupPage(
  answers: Readonly<
    Record<"current" | "previous", CalendarEventsRead | undefined>
  >,
  parent: string,
  query: GroupLevelsQuery,
): GroupPageRead {
  const groupPage = answers.current?.groupPage;

  if (!groupPage) {
    throw new Error("Missing groupPage in calendarEvents response.");
  }

  const emptyValues = createEmptyMetricMap(query.extras);
  const level = parent.split("/").length - 1;
  const hasChildren = query.grouping?.levels[level + 1] !== undefined;
  const previousData = readPreviousByKey(answers.previous, {
    emptyValues,
    extras: query.extras,
  });
  const nodes: GroupNodeRead[] = [];

  for (const raw of groupPage.nodes) {
    nodes.push({
      ...readEventCounts(raw),
      events: null,
      hasChildren,
      id: `${parent}/${String(level)}:${raw.key ?? ""}`,
      key: raw.key,
      label: raw.label,
      level,
      ...readColumnCountsEntry(raw.values, query.extras),
      ...readMetricValuesEntry(raw, query.extras, previousData),
    });
  }

  for (const previous of new Set(previousData.nodes)) {
    const at = findInsertIndex(nodes, previous.key);

    if (at !== -1) {
      nodes.splice(
        at,
        0,
        buildCompareOnlyNode(previous, {
          // A group only in the previous period has no events now.
          counts: readEventCounts({ values: [] }),
          emptyValues,
          extras: query.extras,
          hasChildren,
          level,
          parent,
        }),
      );
    }
  }

  return {
    nodes,
    page: {
      ...groupPage.page,
      total: Math.max(groupPage.page.total, nodes.length),
    },
    parent,
  };
}

// 🔏 Private Functions

/** Builds a compare-only group node for a previous-period entry absent now. */
function buildCompareOnlyNode(
  previous: CalendarGroupRead,
  context: Readonly<{
    counts: Pick<GroupNodeRead, "count">;
    emptyValues: ReadonlyMap<string, null | number>;
    extras: GroupLevelsQuery["extras"];
    hasChildren: boolean;
    level: number;
    parent: string;
  }>,
): GroupNodeRead {
  const byMetric = new Map(context.emptyValues);

  for (const item of previous.values) {
    byMetric.set(item.metric, item.value);
  }

  const values: MetricValue[] = [];

  for (const metric of new Set(context.extras?.metrics)) {
    values.push({
      metric,
      previous: byMetric.get(metric) ?? null,
      value: context.emptyValues.get(metric) ?? null,
    });
  }

  return {
    ...context.counts,
    events: null,
    hasChildren: context.hasChildren,
    id: `${context.parent}/${String(context.level)}:${previous.key ?? ""}`,
    key: previous.key,
    label: previous.label,
    level: context.level,
    values,
  };
}

/** Finds natural key insertion position for a compare-only node, or -1 if already present. */
function findInsertIndex(
  nodes: readonly GroupNodeRead[],
  key: null | string,
): number {
  let insertAt = nodes.length;

  for (const [index, existing] of nodes.entries()) {
    if (existing.key === key) {
      return -1;
    }

    if (
      existing.key === null ||
      NATURAL_COLLATOR.compare(key ?? "\uFFFD", existing.key) < 0
    ) {
      insertAt = Math.min(insertAt, index);
    }
  }

  return insertAt;
}

/** Reads `{ values }` for a current node, merging optional previous values. */
function readMetricValuesEntry(
  raw: CalendarGroupRead,
  extras: GroupLevelsQuery["extras"],
  previousMap: Readonly<{
    byKey: Map<null | string, Map<string, null | number>>;
    fallback: Map<string, null | number>;
  }>,
): Pick<GroupNodeRead, "values"> {
  const metricSet = new Set(extras?.metrics);

  if (metricSet.size === 0) {
    return {};
  }

  const current = new Map<string, null | number>();

  for (const item of raw.values) {
    current.set(item.metric, item.value);
  }

  const previous = previousMap.byKey.get(raw.key) ?? previousMap.fallback;
  const mapped: MetricValue[] = [];

  for (const metric of metricSet) {
    mapped.push({
      metric,
      previous: previous.get(metric) ?? null,
      value: current.get(metric) ?? null,
    });
  }

  return { values: mapped };
}

/** Indexes optional previous-period group metric maps and nodes for compare mode. */
function readPreviousByKey(
  answer: CalendarEventsRead | undefined,
  context: Readonly<{
    emptyValues: ReadonlyMap<string, null | number>;
    extras: GroupLevelsQuery["extras"];
  }>,
): {
  byKey: Map<null | string, Map<string, null | number>>;
  fallback: Map<string, null | number>;
  nodes: readonly CalendarGroupRead[] | undefined;
} {
  const byKey = new Map<null | string, Map<string, null | number>>();
  const groupPage = answer?.groupPage;

  if (!groupPage || new Set(context.extras?.metrics).size === 0) {
    return { byKey, fallback: new Map(), nodes: undefined };
  }

  for (const node of groupPage.nodes) {
    const values = new Map(context.emptyValues);

    for (const item of node.values) {
      values.set(item.metric, item.value);
    }

    byKey.set(node.key, values);
  }

  return {
    byKey,
    fallback: new Map(context.emptyValues),
    nodes: groupPage.nodes,
  };
}
