import { z } from "zod";

import {
  batchedCalendarEventsSchema,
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
      const path = parseNodePath(node.id);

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

/** Flushes the active microtask batch as one aliased `calendarEvents` GraphQL HTTP POST request. */
export async function flushPendingBatch(): Promise<
  Record<string, CalendarEventsRead | Error>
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
  const environment: Record<string, unknown> = import.meta.env;
  const response = await fetch(
    z
      .string()
      .min(1)
      .catch(DEFAULT_CAELUNDAS_API_URL)
      .parse(environment["VITE_CAELUNDAS_API_URL"]),
    {
      body: JSON.stringify({
        query: `${header} {\n${batch.selections.join("\n")}\n}\n\n${CALENDAR_EVENTS_FRAGMENTS}`,
        variables: batch.variables,
      }),
      headers: { "content-type": "application/json" },
      method: "POST",
    },
  );
  const body = responseSchema.parse(await response.json());

  return parseBatchResponse(body);
}

/** Extracts one alias answer from a batched `calendarEvents` response. */
export async function readBatchAlias(
  batchPromise: Promise<Record<string, CalendarEventsRead | Error>>,
  index: number,
  target: { key: string; promise?: Promise<CalendarEventsRead> },
): Promise<CalendarEventsRead> {
  try {
    const data = await batchPromise;
    const entry = data[`c${String(index)}`];

    if (entry instanceof Error) {
      throw entry;
    }

    if (entry === undefined) {
      throw new Error(`Missing calendarEvents result for c${String(index)}.`);
    }

    return entry;
  } catch (error) {
    if (CALENDAR_EVENTS_CACHE.get(target.key) === target.promise) {
      CALENDAR_EVENTS_CACHE.delete(target.key);
    }

    throw error;
  }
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

/** Collects alias-scoped errors when every error targets a string alias, else throws. */
function indexAliasErrors(
  errors: readonly {
    message: string;
    path?: readonly (number | string)[] | undefined;
  }[],
  fallbackMessage: string,
): Map<string, Error> {
  const aliasErrors = new Map<string, Error>();

  for (const error of errors) {
    const alias =
      typeof error.path?.[0] === "string" ? error.path[0] : undefined;

    if (alias === undefined) {
      throw new Error(fallbackMessage);
    }

    if (!aliasErrors.has(alias)) {
      aliasErrors.set(alias, new Error(error.message));
    }
  }

  return aliasErrors;
}

/** Indexes a preview slot's optional previous-period child values by key. */
function indexPreviewPrevious(
  slot: PreviewSlot,
  answers: readonly CalendarEventsRead[],
): Map<string, readonly MetricValueFieldsFragment[]> | undefined {
  if (slot.previousIndex === undefined) {
    return undefined;
  }

  const map = new Map<string, readonly MetricValueFieldsFragment[]>();

  for (const previous of answers[slot.previousIndex]?.groupPage?.nodes ?? []) {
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

/** Validates and maps non-error `calendarEvents` alias entries into `resolved`. */
function mapBatchEntries(
  data: unknown,
  resolved: Record<string, CalendarEventsRead | Error>,
): Record<string, CalendarEventsRead | Error> {
  for (const [alias, raw] of Object.entries(
    batchedCalendarEventsSchema.parse(data),
  )) {
    resolved[alias] = mapBatchResult(raw);
  }

  return resolved;
}

/** Maps a raw GraphQL `eventPage` fragment into `CalendarEventsRead["eventPage"]`. */
function mapBatchEventPage(
  rawEventPage: NonNullable<CalendarEventsResultFieldsFragment["eventPage"]>,
): NonNullable<CalendarEventsRead["eventPage"]> {
  const events: CalendarEventRecord[] = [];

  for (const event of rawEventPage.nodes) {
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

  return {
    events,
    page: { ...rawEventPage.pageInfo, total: rawEventPage.totalCount },
  };
}

/** Maps one raw `calendarEvents` fragment into `CalendarEventsRead`. */
function mapBatchResult(
  raw: CalendarEventsResultFieldsFragment,
): CalendarEventsRead {
  return {
    eventPage: raw.eventPage ? mapBatchEventPage(raw.eventPage) : null,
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
}

/** Isolates alias-scoped GraphQL errors while throwing request-level errors for the whole batch. */
function parseBatchResponse(
  body: z.infer<typeof responseSchema>,
): Record<string, CalendarEventsRead | Error> {
  const errors = body.errors ?? [];
  const firstError = errors[0];

  if (firstError === undefined) {
    return mapBatchEntries(body.data, {});
  }

  const parsedData = z.record(z.string(), z.unknown()).safeParse(body.data);

  if (!parsedData.success) {
    throw new Error(firstError.message);
  }

  const aliasErrors = indexAliasErrors(errors, firstError.message);
  const validEntries: Record<string, unknown> = {};

  for (const [alias, value] of Object.entries(parsedData.data)) {
    if (!aliasErrors.has(alias)) {
      validEntries[alias] = value;
    }
  }

  return mapBatchEntries(validEntries, Object.fromEntries(aliasErrors));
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
