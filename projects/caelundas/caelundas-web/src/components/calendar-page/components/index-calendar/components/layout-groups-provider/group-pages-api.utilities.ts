import {
  COUNT_PAGE_SIZE,
  OPENED_COUNT_PAGE_SIZE,
} from "../../../../../calendar-frame/events-api.constants";
import {
  calendarEventsOptions,
  readCalendarEvents,
  readShared,
} from "../../../../../calendar-frame/events-api.utilities";
import { DEFAULT_PAGE_SIZE } from "../../../../../layouts/components/layout-sections/calendar-reads.constants";
import { toPlacedRead } from "../calendar-providers/hooks/use-open-query/open-places.utilities";

import { toCalendarEventsInput } from "./hooks/use-group-facets/calendar-events-api.utilities";
import {
  applyCounts,
  parseGroupPath,
  toCountCalls,
  toPathSlugs,
} from "./hooks/use-group-facets/hooks/use-open-group-reads/calendar-group-extras.utilities";
import { toGroupPage } from "./hooks/use-group-facets/use-group-facets.utilities";

import type {
  BatchTarget,
  CalendarEventsCall,
  CalendarGroupRead,
  EventPageRead,
  GroupBatchRead,
  GroupPageRead,
  OpenGroupCallContext,
  OpenGroupStep,
} from "../../../../../calendar-frame/events-api.types";
import type { GroupFacetsQuery } from "./hooks/use-group-facets/hooks/use-group-facet-store/calendar-group-tree.types";
import type { QueryClient } from "@tanstack/react-query";

// 🌎 Public Functions

/** Reads one page of the groups beneath a parent, with the period before when compared, and their counts. */
export async function readFacet(
  client: QueryClient,
  query: GroupFacetsQuery,
  { page, parent, signal }: BatchTarget,
): Promise<GroupPageRead> {
  const { extras } = query;
  const pagination = { page, size: query.pageSize ?? DEFAULT_PAGE_SIZE };
  const base = toCalendarEventsInput(query);
  const call = toOpenGroupCall({ base, pagination }, parent);
  const calls = [call];
  const counts: Promise<CalendarGroupRead[]>[] = [];

  for (const count of toCountCalls(call, extras)) {
    counts.push(readCountRows(client, count, signal));
  }

  if (extras?.compareToPrevious) {
    const before = toCalendarEventsInput({ ...query, previousPeriod: true });

    calls.push(toOpenGroupCall({ base: before, pagination }, parent));
  }

  const [[current, previous], rows] = await Promise.all([
    readCalendarEvents(client, calls, signal),
    Promise.all(counts),
  ]);
  const facet = toGroupPage({ current, previous }, parent, query);

  applyCounts(facet.nodes, rows, extras);

  return facet;
}

/**
 * Reads pages of group facets, with what each group counts, and of open groups' events, together.
 */
export async function readGroupBatch(
  client: QueryClient,
  query: GroupFacetsQuery,
  options: Readonly<{
    events: readonly BatchTarget[];
    facets: readonly BatchTarget[];
    signal?: AbortSignal | undefined;
  }>,
): Promise<GroupBatchRead> {
  const { signal } = options;
  const facets: Promise<GroupPageRead>[] = [];
  const events: Promise<GroupBatchRead["events"][number]>[] = [];

  // Loops rather than mapping callbacks keep the call stacks shallow.
  for (const target of options.facets) {
    facets.push(readFacet(client, query, { ...target, signal }));
  }

  for (const target of options.events) {
    events.push(readOpenEvents(client, query, { ...target, signal }));
  }

  const [readFacets, readEvents] = await Promise.all([
    Promise.all(facets),
    Promise.all(events),
  ]);

  return { events: readEvents, facets: readFacets };
}

/** Builds one `calendarEvents` call for an opened path: its next facet, or its events at a leaf. */
export function toOpenGroupCall(
  context: Readonly<OpenGroupCallContext>,
  path: readonly OpenGroupStep[] | string,
): CalendarEventsCall {
  const steps = typeof path === "string" ? parseGroupPath(path) : path;
  const grouping = context.base.query.grouping ?? { facets: [] };
  const depth = steps.length + (context.isLeaf === true ? 0 : 1);
  const facets = grouping.facets.slice(0, depth);
  const opened = toPathSlugs(facets, steps.slice(0, facets.length));

  return assembleOpenCall(context.base, {
    // Every group is counted, though the strips ask other metrics or none.
    counted: toCountedMetrics(
      context.base.metrics,
      facets.length > opened.length,
    ),
    facets,
    pagination: context.pagination,
    path: opened,
  });
}

// 🔏 Private Functions

/**
 * The call for one opened path: the facets down to the next, or, at a leaf, to
 * the path alone, which answers its events.
 */
function assembleOpenCall(
  base: OpenGroupCallContext["base"],
  parts: Readonly<{
    counted: string[];
    facets: string[];
    pagination: OpenGroupCallContext["pagination"];
    path: string[];
  }>,
): CalendarEventsCall {
  const { counted, facets, path } = parts;
  const query = { ...base.query };

  delete query.grouping;

  return {
    ...(counted.length > 0 ? { metrics: counted } : {}),
    query: {
      ...query,
      ...(facets.length > 0 ? { grouping: { facets } } : {}),
      pagination: { ...base.query.pagination, ...parts.pagination },
      ...(path.length > 0 ? { path } : {}),
    },
  };
}

/** Reads every row of one count read. */
async function readCountRows(
  client: QueryClient,
  call: CalendarEventsCall,
  signal: AbortSignal | undefined,
): Promise<CalendarGroupRead[]> {
  const rows: CalendarGroupRead[] = [];
  const size = call.query.path ? OPENED_COUNT_PAGE_SIZE : COUNT_PAGE_SIZE;

  for (let count = 1, page = 1; page <= count; page += 1) {
    const pagination = { page, size };
    const query = { ...call.query, pagination };
    const { groupPage } = await readShared(
      client,
      calendarEventsOptions({ ...call, query }),
      signal,
    );

    rows.push(...(groupPage?.nodes ?? []));
    count = groupPage?.page.count ?? 1;
  }

  return rows;
}

/** Reads one page of the events of a last-facet group, in the place it is open in. */
async function readOpenEvents(
  client: QueryClient,
  query: GroupFacetsQuery,
  { page, parent, signal }: BatchTarget,
): Promise<{ parent: string; read: EventPageRead }> {
  const base = toCalendarEventsInput({
    ...query,
    extras: undefined,
    ...query.leaf,
    // A group's own id starts at its first slash, after its place.
    ...toPlacedRead(parent.slice(0, parent.indexOf("/")), query.filter),
  });
  const pagination = { page, size: query.pageSize ?? DEFAULT_PAGE_SIZE };
  const [answer] = await readCalendarEvents(
    client,
    [toOpenGroupCall({ base, isLeaf: true, pagination }, parent)],
    signal,
  );

  if (!answer?.eventPage) {
    throw new Error("Missing eventPage in calendarEvents response.");
  }

  return { parent, read: answer.eventPage };
}

/** The metrics a call asks, with `events` among them when it answers groups. */
function toCountedMetrics(
  metrics: readonly string[] | undefined,
  isGrouped: boolean,
): string[] {
  const names = [...(metrics ?? [])];

  return !isGrouped || names.includes("events") ? names : [...names, "events"];
}
