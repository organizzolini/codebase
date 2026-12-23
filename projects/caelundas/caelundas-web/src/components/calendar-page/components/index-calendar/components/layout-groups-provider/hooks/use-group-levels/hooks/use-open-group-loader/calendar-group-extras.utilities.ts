import {
  EXTRA_CALL_LIMIT,
  TIME_KEY_PATTERN,
  TOTAL_DURATION_NAME,
} from "../../../../../../../../../calendar-frame/events-api.constants";
import { NATURAL_COLLATOR } from "../../../../../../../../../layouts/components/layout-calendar/hooks/use-layout-calendar-groups/use-layout-calendar-groups.constants";
import { createEmptyMetricMap } from "../../use-group-levels.utilities";

import {
  applyDayCounts,
  applySpanCounts,
  planCountReads,
  toDayRead,
  toSpanRead,
} from "./calendar-group-plan.utilities";

import type { FilterItemInput } from "../../../../../../../../../../graphql/generated/operations";
import type {
  CalendarEventsCall,
  CalendarEventsRead,
  CalendarEventsVariables,
  CalendarGroupRead,
  CountSlot,
  GroupExtras,
  GroupNodeRead,
  GroupPageRead,
  MetricGroup,
  MetricValue,
  OpenGroupStep,
  PreviewSlot,
} from "../../../../../../../../../calendar-frame/events-api.types";

// 🌎 Public Functions

/** Applies each level's day and span counts, and the batched child-tag previews, to their nodes. */
export function applyExtraAnswers(
  batch: Readonly<{
    counted: readonly CalendarEventsRead[];
    countSlots: readonly CountSlot[];
    previewSlots: readonly PreviewSlot[];
  }>,
  answers: readonly CalendarEventsRead[],
  extras: GroupExtras | undefined,
): void {
  const emptyValues = createEmptyMetricMap(extras);
  const metrics = [...new Set(extras?.metrics)];
  const groups = Array.from([...batch.counted, ...answers], readGroupNodes);

  applyDayCounts(batch.countSlots, groups);
  applySpanCounts(batch.countSlots, groups);

  for (const slot of batch.previewSlots) {
    const previous = indexPreviewPrevious(slot, answers, emptyValues);
    const previews: MetricGroup[] = [];

    for (const child of readGroupNodes(answers[slot.currentIndex])) {
      const preview = toPreviewNode(child, slot.node, { metrics, previous });

      if (preview !== null) {
        previews.push(preview);
      }
    }

    for (const extra of collectCompareOnlyPreviews(
      readGroupNodes(answers[slot.previousIndex ?? -1]),
      slot.node,
      { emptyValues, metrics, previews },
    )) {
      insertPreviewSorted(previews, extra);
    }

    if (previews.length > 0) {
      slot.node.previews = previews;
    }
  }
}

/** Builds batched child-tag preview calls for a wave's levels. */
export function buildExtraCalls(
  bases: Readonly<{
    current: CalendarEventsVariables;
    previous: CalendarEventsVariables | undefined;
  }>,
  {
    extras,
    levels,
  }: Readonly<{
    extras: GroupExtras | undefined;
    levels: readonly GroupPageRead[];
  }>,
  first: Readonly<{
    answers: readonly CalendarEventsRead[];
    calls: readonly CalendarEventsCall[];
    slots: readonly { countFrom: number; countTo: number; parent: string }[];
  }>,
): {
  calls: CalendarEventsCall[];
  counted: readonly CalendarEventsRead[];
  countSlots: CountSlot[];
  previewSlots: PreviewSlot[];
} {
  const { metrics, previews } = extras ?? {};
  const calls: CalendarEventsCall[] = [];
  const previewSlots: PreviewSlot[] = [];
  const selection = buildMetricSelection(metrics);
  const previewKeys = new Set(previews);
  const countSlots: CountSlot[] = [];

  for (const page of levels) {
    const reads = planCountReads(calls, first, page.parent);

    countSlots.push({
      days: toDayRead(page.nodes, reads, extras),
      spans: toSpanRead(page.nodes, reads, extras),
    });

    for (const node of page.nodes) {
      const path = parseGroupPath(node.id);

      if (isPreviewTag(node.key, selection.length, previewKeys)) {
        previewSlots.push(
          pushPreviewCall(node, node.key, {
            calls,
            currentFilter: buildPathFiltering(bases.current, path),
            previousFilter: bases.previous
              ? buildPathFiltering(bases.previous, path)
              : undefined,
            selection,
          }),
        );
      }
    }
  }

  return { calls, counted: first.answers, countSlots, previewSlots };
}

/** Appends open-group filter items for `path` onto `base.filtering`. */
export function buildPathFiltering(
  base: CalendarEventsVariables,
  path: readonly OpenGroupStep[],
): FilterItemInput[] {
  const filtering: FilterItemInput[] = [...(base.filtering ?? [])];
  const baseGrouping = base.grouping ?? [];

  for (const [stepIndex, step] of path.entries()) {
    if (step.key === null) {
      const entries = baseGrouping[stepIndex] ?? [];

      if (entries.length > 0) {
        filtering.push({
          negated: true,
          operator: "IS_ANY_OF",
          values: [...entries],
        });
      }
    } else {
      filtering.push({ operator: "IS_ANY_OF", values: [step.key] });
    }
  }

  return filtering;
}

/** Parses a client group id (`/0:a/1:b` or `/0:`) into its ancestor key steps. */
export function parseGroupPath(parentId: string): OpenGroupStep[] {
  const steps: OpenGroupStep[] = [];

  for (const match of parentId.matchAll(/\/\d+:([^/]*)/gu)) {
    const rawKey = match[1] ?? "";

    steps.push({ key: rawKey === "" ? null : rawKey });
  }

  return steps;
}

// 🔏 Private Functions

/** Builds deduplicated metric names, `events` first, when metrics are requested. */
function buildMetricSelection(
  metrics: null | readonly string[] | undefined,
): string[] {
  const set = new Set(metrics);

  set.delete("");

  if (set.size === 0) {
    return [];
  }

  set.delete("events");

  const names = ["events"];

  for (const metric of set) {
    names.push(metric === "duration" ? TOTAL_DURATION_NAME : metric);
  }

  return names;
}

/** Builds compare-only child previews present only in the previous period. */
function collectCompareOnlyPreviews(
  previousNodes: readonly CalendarGroupRead[],
  parent: GroupNodeRead,
  context: Readonly<{
    emptyValues: ReadonlyMap<string, null | number>;
    metrics: readonly string[];
    previews: readonly MetricGroup[];
  }>,
): MetricGroup[] {
  const seen = new Set<null | string>([null, parent.key]);

  for (const existing of context.previews) {
    seen.add(existing.key);
  }

  const added: MetricGroup[] = [];

  for (const previous of previousNodes) {
    if (seen.has(previous.key)) {
      continue;
    }

    const previousMap = new Map(context.emptyValues);

    for (const item of previous.values) {
      previousMap.set(item.metric, item.value);
    }

    const values: MetricValue[] = [];

    for (const metric of context.metrics) {
      values.push({
        metric,
        previous: previousMap.get(metric) ?? null,
        value: context.emptyValues.get(metric) ?? null,
      });
    }

    added.push({
      id: `${parent.id}/${String(parent.level + 1)}:${String(previous.key)}`,
      isPreview: true,
      key: previous.key,
      label: previous.label,
      level: parent.level + 1,
      path: null,
      rank: null,
      values,
    });
  }

  return added;
}

/** Indexes a preview slot's optional previous-period child values by key. */
function indexPreviewPrevious(
  slot: PreviewSlot,
  answers: readonly CalendarEventsRead[],
  emptyValues: ReadonlyMap<string, null | number>,
): {
  byKey: Map<string, Map<string, null | number>>;
  fallback: Map<string, null | number>;
} {
  const byKey = new Map<string, Map<string, null | number>>();

  if (slot.previousIndex === undefined) {
    return { byKey, fallback: new Map() };
  }

  for (const previous of answers[slot.previousIndex]?.groupPage?.nodes ?? []) {
    const values = new Map(emptyValues);

    for (const item of previous.values) {
      values.set(item.metric, item.value);
    }

    byKey.set(previous.key ?? "", values);
  }

  return { byKey, fallback: new Map(emptyValues) };
}

/** Inserts one compare-only preview into `previews` in natural key order. */
function insertPreviewSorted(
  previews: MetricGroup[],
  preview: MetricGroup,
): void {
  const key = preview.key ?? "";
  let at = previews.length;

  for (const [index, existing] of previews.entries()) {
    if (
      existing.key === null ||
      NATURAL_COLLATOR.compare(key, existing.key) < 0
    ) {
      at = index;
      break;
    }
  }

  previews.splice(at, 0, preview);
}

/** Whether a group key qualifies for child-tag metric previews. */
function isPreviewTag(
  key: null | string,
  selectionLength: number,
  previewKeys: ReadonlySet<string>,
): key is string {
  return (
    selectionLength > 0 &&
    key !== null &&
    previewKeys.has(key) &&
    !TIME_KEY_PATTERN.test(key)
  );
}

/** Queues one node's current and optional previous preview calls into `calls`. */
function pushPreviewCall(
  node: GroupNodeRead,
  key: string,
  context: Readonly<{
    calls: CalendarEventsCall[];
    currentFilter: FilterItemInput[];
    previousFilter: FilterItemInput[] | undefined;
    selection: string[];
  }>,
): PreviewSlot {
  const shared = {
    grouping: [[key]],
    pagination: { page: 1, size: EXTRA_CALL_LIMIT },
    selection: context.selection,
  };
  const currentIndex = context.calls.length;

  context.calls.push({ ...shared, filtering: context.currentFilter });

  if (context.previousFilter === undefined) {
    return { currentIndex, node };
  }

  const previousIndex = context.calls.length;

  context.calls.push({ ...shared, filtering: context.previousFilter });

  return { currentIndex, node, previousIndex };
}

/** Reads group nodes from an optional `CalendarEventsRead` answer. */
function readGroupNodes(
  answer: CalendarEventsRead | undefined,
): readonly CalendarGroupRead[] {
  return answer?.groupPage?.nodes ?? [];
}

/** Maps one child tag node into a `GroupNodeRead` preview entry, or null when skipped. */
function toPreviewNode(
  child: CalendarGroupRead,
  parent: GroupNodeRead,
  options: Readonly<{
    metrics: readonly string[];
    previous: Readonly<{
      byKey: Map<string, Map<string, null | number>>;
      fallback: Map<string, null | number>;
    }>;
  }>,
): MetricGroup | null {
  if (child.key === null || child.key === parent.key) {
    return null;
  }

  const current = new Map<string, null | number>();

  for (const item of child.values) {
    current.set(item.metric, item.value);
  }

  const previous =
    options.previous.byKey.get(child.key) ?? options.previous.fallback;
  const values: MetricValue[] = [];

  for (const metric of options.metrics) {
    values.push({
      metric,
      previous: previous.get(metric) ?? null,
      value: current.get(metric) ?? null,
    });
  }

  return {
    id: `${parent.id}/${String(parent.level + 1)}:${child.key}`,
    isPreview: true,
    key: child.key,
    label: child.label,
    level: parent.level + 1,
    path: null,
    rank: null,
    values,
  };
}
