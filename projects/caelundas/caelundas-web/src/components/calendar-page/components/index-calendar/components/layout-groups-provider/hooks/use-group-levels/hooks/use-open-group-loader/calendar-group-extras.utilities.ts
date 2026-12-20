import {
  EXTRA_CALL_LIMIT,
  TIME_KEY_PATTERN,
} from "../../../../../../../../../calendar-frame/events-api.constants";
import { NATURAL_COLLATOR } from "../../../../../../../../../layouts/components/layout-calendar/hooks/use-layout-calendar-groups/use-layout-calendar-groups.constants";
import { createEmptyMetricMap } from "../../use-group-levels.utilities";

import type {
  CalendarGroupFieldsFragment,
  FilterItemInput,
  MetricValueFieldsFragment,
  SelectionItemInput,
} from "../../../../../../../../../../graphql/generated/operations";
import type {
  CalendarEventsCall,
  CalendarEventsRead,
  CalendarEventsVariables,
  GroupExtras,
  GroupNodeRead,
  GroupPageRead,
  MetricGroup,
  OpenGroupStep,
  PreviewSlot,
} from "../../../../../../../../../calendar-frame/events-api.types";

// 🌎 Public Functions

/** Applies batched `during_day` or child-tag preview answers to target nodes. */
export function applyExtraAnswers(
  batch: Readonly<{
    dayTargets: readonly GroupNodeRead[];
    previewSlots: readonly PreviewSlot[];
  }>,
  answers: readonly CalendarEventsRead[],
  extras: GroupExtras | undefined,
): void {
  applyDayTargets(batch.dayTargets, answers);

  const emptyValues = createEmptyMetricMap(extras);
  const metrics = [...new Set(extras?.metrics)];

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

/** Builds batched `during_day` or child-tag preview calls for a wave's levels. */
export function buildExtraCalls(
  bases: Readonly<{
    current: CalendarEventsVariables;
    previous: CalendarEventsVariables | undefined;
  }>,
  levels: readonly GroupPageRead[],
  extras: GroupExtras | undefined,
): {
  calls: CalendarEventsCall[];
  dayTargets: GroupNodeRead[];
  previewSlots: PreviewSlot[];
} {
  const { days, metrics, previews } = extras ?? {};
  const calls: CalendarEventsCall[] = [];
  const dayTargets: GroupNodeRead[] = [];
  const previewSlots: PreviewSlot[] = [];
  const selection = buildMetricSelection(metrics);
  const previewKeys = new Set(previews);

  for (const page of levels) {
    for (const node of page.nodes) {
      const path = parseGroupPath(node.id);

      if (days === true) {
        dayTargets.push(node);
        calls.push({
          filtering: buildPathFiltering(bases.current, path),
          grouping: [["during_day"]],
          pagination: { limit: EXTRA_CALL_LIMIT, page: 1 },
          selection: [{ metric: "events" }],
        });
      }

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

  return { calls, dayTargets, previewSlots };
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
          operator: "HAS_ANY_OF",
          values: [...entries],
        });
      }
    } else {
      filtering.push({ operator: "HAS_ANY_OF", values: [step.key] });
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

/** Attaches mapped `during_day` counts onto each day-count target node. */
function applyDayTargets(
  dayTargets: readonly GroupNodeRead[],
  answers: readonly CalendarEventsRead[],
): void {
  for (const [index, node] of dayTargets.entries()) {
    const answer = answers[index];
    const dayNodes = answer?.groupPage ? answer.groupPage.nodes : [];
    const dayCounts: { count: number; day: string }[] = [];

    for (const dayNode of dayNodes) {
      const key = String(dayNode.key);

      if (!key.startsWith("during_day_")) {
        continue;
      }

      let count = 0;

      for (const item of dayNode.values) {
        if (item.metric === "events") {
          count = Number(item.value);
          break;
        }
      }

      dayCounts.push({
        count,
        day: key.slice("during_day_".length).replaceAll("_", "-"),
      });
    }

    node.dayCounts = dayCounts;
  }
}

/** Builds deduplicated metric selection items when metrics are requested. */
function buildMetricSelection(
  metrics: null | readonly string[] | undefined,
): SelectionItemInput[] {
  const set = new Set(metrics);

  set.delete("");

  if (set.size === 0) {
    return [];
  }

  const items: SelectionItemInput[] = [{ metric: "events" }];

  set.delete("events");

  for (const metric of set) {
    items.push({ metric });
  }

  return items;
}

/** Builds compare-only child previews present only in the previous period. */
function collectCompareOnlyPreviews(
  previousNodes: readonly CalendarGroupFieldsFragment[],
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

    const values: MetricValueFieldsFragment[] = [];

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
    selection: SelectionItemInput[];
  }>,
): PreviewSlot {
  const shared = {
    grouping: [[key]],
    pagination: { limit: EXTRA_CALL_LIMIT, page: 1 },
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
): readonly CalendarGroupFieldsFragment[] {
  return answer?.groupPage?.nodes ?? [];
}

/** Maps one child tag node into a `GroupNodeRead` preview entry, or null when skipped. */
function toPreviewNode(
  child: CalendarGroupFieldsFragment,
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
  const values: MetricValueFieldsFragment[] = [];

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
