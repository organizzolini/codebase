import { COUNT_PAGE_SIZE } from "../../../../../calendar-frame/events-api.constants";
import {
  calendarEventsOptions,
  readCalendarEvents,
  readShared,
} from "../../../../../calendar-frame/events-api.utilities";
import { DEFAULT_PAGE_SIZE } from "../../../../../layouts/components/layout-sections/calendar-reads.constants";
import { toPlacedRead } from "../calendar-providers/hooks/use-open-query/open-places.utilities";

import { toCalendarEventsInput } from "./hooks/use-group-levels/calendar-events-api.utilities";
import {
  applyCounts,
  parseGroupPath,
  toCountCalls,
  toPathSlugs,
} from "./hooks/use-group-levels/hooks/use-open-group-reads/calendar-group-extras.utilities";
import { toGroupPage } from "./hooks/use-group-levels/use-group-levels.utilities";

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
import type { GroupLevelsQuery } from "./hooks/use-group-levels/hooks/use-group-level-store/calendar-group-tree.types";
import type { QueryClient } from "@tanstack/react-query";

// 🌎 Public Functions

/**
 * Reads pages of group levels, with what each group counts, and of open groups' events, together.
 */
export async function readGroupBatch(
  client: QueryClient,
  query: GroupLevelsQuery,
  options: Readonly<{
    events: readonly BatchTarget[];
    levels: readonly BatchTarget[];
    signal?: AbortSignal | undefined;
  }>,
): Promise<GroupBatchRead> {
  const { signal } = options;
  const levels: Promise<GroupPageRead>[] = [];
  const events: Promise<GroupBatchRead["events"][number]>[] = [];

  // Loops rather than mapping callbacks keep the call stacks shallow.
  for (const target of options.levels) {
    levels.push(readLevel(client, query, { ...target, signal }));
  }

  for (const target of options.events) {
    events.push(readOpenEvents(client, query, { ...target, signal }));
  }

  const [readLevels, readEvents] = await Promise.all([
    Promise.all(levels),
    Promise.all(events),
  ]);

  return { events: readEvents, levels: readLevels };
}

/** Reads one page of the groups beneath a parent, with the period before when compared, and their counts. */
export async function readLevel(
  client: QueryClient,
  query: GroupLevelsQuery,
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
  const level = toGroupPage({ current, previous }, parent, query);

  applyCounts(level.nodes, rows, extras);

  return level;
}

/** Builds one `calendarEvents` call for an opened path: its next level, or its events at a leaf. */
export function toOpenGroupCall(
  context: Readonly<OpenGroupCallContext>,
  path: readonly OpenGroupStep[] | string,
): CalendarEventsCall {
  const steps = typeof path === "string" ? parseGroupPath(path) : path;
  const grouping = context.base.query.grouping ?? { levels: [] };
  const depth = steps.length + (context.isLeaf === true ? 0 : 1);
  const levels = grouping.levels.slice(0, depth);
  const opened = toPathSlugs(levels, steps.slice(0, levels.length));

  return assembleOpenCall(context.base, {
    // Every group is counted, though the strips ask other metrics or none.
    counted: toCountedMetrics(
      context.base.metrics,
      levels.length > opened.length,
    ),
    levels,
    pagination: context.pagination,
    path: opened,
  });
}

// 🔏 Private Functions

/**
 * The call for one opened path: the levels down to the next, or, at a leaf, to
 * the path alone, which answers its events.
 */
function assembleOpenCall(
  base: OpenGroupCallContext["base"],
  parts: Readonly<{
    counted: string[];
    levels: string[];
    pagination: OpenGroupCallContext["pagination"];
    path: string[];
  }>,
): CalendarEventsCall {
  const { counted, levels, path } = parts;
  const query = { ...base.query };

  delete query.grouping;

  return {
    ...(counted.length > 0 ? { metrics: counted } : {}),
    query: {
      ...query,
      ...(levels.length > 0 ? { grouping: { levels } } : {}),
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

  for (let count = 1, page = 1; page <= count; page += 1) {
    const pagination = { page, size: COUNT_PAGE_SIZE };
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

/** Reads one page of the events of a last-level group, in the place it is open in. */
async function readOpenEvents(
  client: QueryClient,
  query: GroupLevelsQuery,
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
