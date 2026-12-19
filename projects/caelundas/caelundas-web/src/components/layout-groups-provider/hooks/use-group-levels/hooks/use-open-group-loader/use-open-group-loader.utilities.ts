import { z } from "zod";

import {
  batchedCalendarEventsSchema,
  CALENDAR_ARGUMENT_SPECS,
  CALENDAR_EVENTS_CACHE,
  CALENDAR_EVENTS_FRAGMENTS,
  DEFAULT_CAELUNDAS_API_URL,
  EXTRA_CALL_LIMIT,
  PENDING_CALENDAR_BATCH,
  responseSchema,
  TIME_KEY_PATTERN,
} from "../../events-api.constants";

import type {
  CalendarEventsResultFieldsFragment,
  CalendarGroupFieldsFragment,
  FilterItemInput,
  MetricValueFieldsFragment,
  SelectionItemInput,
} from "../../../../../../graphql/generated/operations";
import type {
  CalendarEventRecord,
  CalendarEventsCall,
  CalendarEventsRead,
  CalendarEventsVariables,
  GroupExtras,
  GroupNodeRead,
  GroupPageRead,
  OpenGroupStep,
  PreviewSlot,
} from "../../events-api.types";
import type { FailedRead } from "../use-group-level-actions/hooks/use-group-level-failure/use-group-level-failure.types";
import type { OpenGroupLoaderInput } from "./use-open-group-loader.types";

// 🌎 Public Functions

/** Appends one aliased `calendarEvents` call to the pending microtask batch and returns its index. */
export function appendBatchCall(
  batch: NonNullable<typeof PENDING_CALENDAR_BATCH.current>,
  call: CalendarEventsCall,
): number {
  const index = batch.selections.length;
  const args: string[] = [];

  for (const [name, graphQlType] of CALENDAR_ARGUMENT_SPECS) {
    const value = call[name];

    if (value !== undefined && value !== null) {
      const variableName = `${name}${String(index)}`;

      batch.declarations.push(`$${variableName}: ${graphQlType}`);
      args.push(`${name}: $${variableName}`);
      batch.variables[variableName] = value;
    }
  }

  batch.selections.push(
    `  c${String(index)}: calendarEvents${args.length === 0 ? "" : `(${args.join(", ")})`} {\n    ...CalendarEventsResultFields\n  }`,
  );

  return index;
}

/** Applies batched `during_day` or child-tag preview answers to target nodes. */
export function applyExtraAnswers(
  batch: Readonly<{
    dayTargets: readonly GroupNodeRead[];
    previewSlots: readonly PreviewSlot[];
  }>,
  answers: readonly CalendarEventsRead[],
  extras: GroupExtras | undefined,
): void {
  for (const [index, node] of batch.dayTargets.entries()) {
    node.dayCounts = readDayCounts(readGroupNodes(answers[index]));
  }

  for (const slot of batch.previewSlots) {
    const previousMap = indexPreviewPrevious(slot, answers);
    const previews: NonNullable<GroupNodeRead["previews"]> = [];

    for (const child of readGroupNodes(answers[slot.currentIndex])) {
      if (child.key !== null && child.key !== slot.node.key) {
        previews.push(
          toPreviewNode(child, slot.node, {
            childKey: child.key,
            metrics: extras?.metrics,
            previousMap,
          }),
        );
      }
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
      if (days === true) {
        dayTargets.push(node);
        calls.push({
          filtering: buildPathFiltering(bases.current, parseNodePath(node.id)),
          grouping: [["during_day"]],
          pagination: { limit: EXTRA_CALL_LIMIT, page: 1 },
          selection: [{ metric: "events" }],
        });
      }

      if (isPreviewTag(node.key, selection.length, previewKeys)) {
        const path = parseNodePath(node.id);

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

/** Flushes the active microtask batch as one aliased `calendarEvents` GraphQL HTTP POST request. */
export async function flushPendingBatch(): Promise<
  Record<string, CalendarEventsResultFieldsFragment>
> {
  const batch = PENDING_CALENDAR_BATCH.current;

  PENDING_CALENDAR_BATCH.current = undefined;

  if (batch === undefined || batch.selections.length === 0) {
    return {};
  }

  const header =
    batch.declarations.length === 0
      ? "query CalendarEvents"
      : `query CalendarEvents(${batch.declarations.join(", ")})`;
  const payload = {
    query: `${header} {\n${batch.selections.join("\n")}\n}\n\n${CALENDAR_EVENTS_FRAGMENTS}`,
    variables: batch.variables,
  };
  const environment: Record<string, unknown> = import.meta.env;
  const url = z
    .string()
    .min(1)
    .catch(DEFAULT_CAELUNDAS_API_URL)
    .parse(environment["VITE_CAELUNDAS_API_URL"]);
  const response = await fetch(url, {
    body: JSON.stringify(payload),
    headers: { "content-type": "application/json" },
    method: "POST",
  });
  const body = responseSchema.parse(await response.json());

  if (body.errors?.[0] !== undefined) {
    throw new Error(body.errors[0].message);
  }

  return batchedCalendarEventsSchema.parse(body.data);
}

/** Extracts and maps one alias from a batched `calendarEvents` response. */
export async function readBatchAlias(
  batchPromise: Promise<Record<string, CalendarEventsResultFieldsFragment>>,
  index: number,
  target: { key: string; promise?: Promise<CalendarEventsRead> },
): Promise<CalendarEventsRead> {
  try {
    const data = await batchPromise;
    const raw = data[`c${String(index)}`];

    if (raw === undefined) {
      throw new Error(`Missing calendarEvents result for c${String(index)}.`);
    }

    let eventPage: CalendarEventsRead["eventPage"] = null;

    if (raw.eventPage) {
      const events: CalendarEventRecord[] = [];

      for (const event of raw.eventPage.nodes) {
        events.push({
          color: null,
          durationMinutes: Number(event.durationMinutes),
          end: new Date(event.end),
          id: event.id,
          name: event.name ?? "",
          note: event.note,
          start: new Date(event.start),
          startLocalDay: event.startLocalDay,
          startLocalHour: event.startLocalHour,
          tags: event.tags,
          timezone: event.timezone,
        });
      }

      eventPage = {
        events,
        page: { ...raw.eventPage.pageInfo, total: raw.eventPage.totalCount },
      };
    }

    return {
      eventPage,
      groupPage: raw.groupPage
        ? {
            nodes: raw.groupPage.nodes,
            page: {
              ...raw.groupPage.pageInfo,
              total: raw.groupPage.totalCount,
            },
          }
        : null,
      timezone: raw.timezone,
      values: raw.values,
    };
  } catch (error) {
    if (CALENDAR_EVENTS_CACHE.get(target.key) === target.promise) {
      CALENDAR_EVENTS_CACHE.delete(target.key);
    }

    throw error;
  }
}

/** Ends a failure an answer covers, or records a failed read under its parents. */
export function settle(
  read: Promise<unknown>,
  outcome: Readonly<{
    clear: OpenGroupLoaderInput["clear"];
    fail: OpenGroupLoaderInput["fail"];
    key: string;
    parents: readonly string[];
    read: FailedRead;
    release: () => void;
  }>,
): void {
  const { clear, fail, key, parents } = outcome;

  read.then(
    () => {
      clear(key, parents);
    },
    (error: unknown) => {
      outcome.release();
      fail(error, parents, outcome.read);
    },
  );
}

// 🔏 Private Functions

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

/** Indexes a preview slot's optional previous-period child values by key. */
function indexPreviewPrevious(
  slot: PreviewSlot,
  answers: readonly CalendarEventsRead[],
): Map<string, readonly MetricValueFieldsFragment[]> | undefined {
  const previousIndex = slot.previousIndex;

  if (previousIndex === undefined) {
    return undefined;
  }

  const map = new Map<string, readonly MetricValueFieldsFragment[]>();

  for (const previous of answers[previousIndex]?.groupPage?.nodes ?? []) {
    map.set(previous.key ?? "", previous.values);
  }

  return map;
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

/** Parses `/<n>:<key>` segments of a client group id into steps. */
function parseNodePath(id: string): OpenGroupStep[] {
  const steps: OpenGroupStep[] = [];

  for (const match of id.matchAll(/\/\d+:([^/]*)/gu)) {
    const rawKey = match[1] ?? "";

    steps.push({ key: rawKey === "" ? null : rawKey });
  }

  return steps;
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
  const currentIndex = context.calls.length;

  context.calls.push({
    filtering: context.currentFilter,
    grouping: [[key]],
    pagination: { limit: EXTRA_CALL_LIMIT, page: 1 },
    selection: context.selection,
  });

  if (context.previousFilter === undefined) {
    return { currentIndex, node };
  }

  const previousIndex = context.calls.length;

  context.calls.push({
    filtering: context.previousFilter,
    grouping: [[key]],
    pagination: { limit: EXTRA_CALL_LIMIT, page: 1 },
    selection: context.selection,
  });

  return { currentIndex, node, previousIndex };
}

/** Maps `during_day` group nodes into ascending `{ count, day }` entries. */
function readDayCounts(
  dayNodes: readonly CalendarGroupFieldsFragment[],
): { count: number; day: string }[] {
  const dayCounts: { count: number; day: string }[] = [];

  for (const dayNode of dayNodes) {
    const key = dayNode.key ?? "";

    if (!key.startsWith("during_day_")) {
      continue;
    }

    let count = 0;

    for (const item of dayNode.values) {
      if (item.metric === "events") {
        count = item.value ?? 0;
        break;
      }
    }

    dayCounts.push({
      count,
      day: key.slice("during_day_".length).replaceAll("_", "-"),
    });
  }

  return dayCounts;
}

/** Reads group nodes from an optional `CalendarEventsRead` answer. */
function readGroupNodes(
  answer: CalendarEventsRead | undefined,
): readonly CalendarGroupFieldsFragment[] {
  return answer?.groupPage?.nodes ?? [];
}

/** Maps one child tag node into a `GroupNodeRead` preview entry. */
function toPreviewNode(
  child: CalendarGroupFieldsFragment,
  parent: GroupNodeRead,
  options: Readonly<{
    childKey: string;
    metrics: null | readonly string[] | undefined;
    previousMap: Map<string, readonly MetricValueFieldsFragment[]> | undefined;
  }>,
): NonNullable<GroupNodeRead["previews"]>[number] {
  const current = new Map<string, null | number>();
  const previous = new Map<string, null | number>([["events", 0]]);

  for (const item of child.values) {
    current.set(item.metric, item.value);
  }

  for (const item of new Set(options.previousMap?.get(options.childKey))) {
    previous.set(item.metric, item.value);
  }

  const values: MetricValueFieldsFragment[] = [];

  for (const metric of new Set(options.metrics)) {
    values.push({
      metric,
      previous: options.previousMap ? (previous.get(metric) ?? null) : null,
      value: current.get(metric) ?? null,
    });
  }

  return {
    id: `${parent.id}/${String(parent.level + 1)}:${options.childKey}`,
    isPreview: true,
    key: options.childKey,
    label: child.label,
    level: parent.level + 1,
    path: null,
    rank: null,
    values,
  };
}
