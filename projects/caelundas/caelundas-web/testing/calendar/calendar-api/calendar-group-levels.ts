import {
  applyPages,
  emptyStore,
} from "../../../src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/hooks/use-group-level-store/calendar-group-store.utilities";

import type {
  CalendarEventRecord,
  EventPageRead,
  GroupNodeRead,
  GroupPageRead,
} from "../../../src/components/calendar-frame/events-api.types";
import type {
  GroupLevelsQuery,
  GroupTree,
} from "../../../src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/hooks/use-group-level-store/calendar-group-tree.types";

// 🧩 Group Reads

export const QUERY: GroupLevelsQuery = { days: ["2026-03-01", "2026-03-31"] };
export const A = "/0:a";
export const A_X = "/0:a/1:x";
export const B = "/0:b";
export const B_X = "/0:b/1:x";

export const EVENTS: EventPageRead = {
  events: [],
  page: { count: 1, limit: 100, page: 1, total: 0 },
};

/**
 * A read the test settles by hand.
 */
export function defer<TValue>(): {
  promise: Promise<TValue>;
  reject: (reason: Error) => void;
  resolve: (value: TValue) => void;
} {
  const settle = {
    reject: (_reason: Error): void => {},
    resolve: (_value: TValue): void => {},
  };
  const promise = new Promise<TValue>((resolve, reject) => {
    settle.reject = reject;
    settle.resolve = resolve;
  });

  return { promise, ...settle };
}

/**
 * One page of a level, the empty parent for the top.
 */
export function level(
  parent: string,
  nodes: GroupNodeRead[],
  page?: GroupPageRead["page"],
): GroupPageRead {
  return {
    nodes,
    page: page ?? { count: 1, limit: 100, page: 1, total: nodes.length },
    parent,
  };
}

/**
 * One group as the API answers it.
 */
export function node(
  id: string,
  hasChildren: boolean,
  events?: EventPageRead,
): GroupNodeRead {
  return {
    count: 1,
    events: events ?? null,
    hasChildren,
    id,
    key: id,
    label: id,
    level: id.split("/").length - 2,
  };
}

/**
 * An event as the API reads it, told apart by its number.
 */
export function toRecord(index: number): CalendarEventRecord {
  const at = new Date(Date.UTC(2026, 2, index));

  return {
    color: null,
    durationMinutes: 0,
    end: at,
    id: `event-${String(index)}`,
    name: `Event ${String(index)}`,
    note: "",
    start: at,
    tags: [],
    timezone: "UTC",
  };
}

export const EVENT_ONE = toRecord(1);
export const EVENT_TWO = toRecord(2);
export const PAGE_ONE_OF_TWO = { count: 2, limit: 1, page: 1, total: 2 };
export const PAGE_TWO_OF_TWO = { count: 2, limit: 1, page: 2, total: 2 };
export const OTHER: GroupLevelsQuery = { days: ["2026-04-01", "2026-04-30"] };
export const GROUPED: GroupLevelsQuery = {
  ...QUERY,
  grouping: { levels: [{ field: "month" }] },
};

/**
 * What a load read: the query, and the levels given, as the loader keeps them.
 */
export function tree(
  query: GroupLevelsQuery,
  ...levels: GroupPageRead[]
): GroupTree {
  const key = JSON.stringify(query);

  return { query, store: applyPages(emptyStore(key), key, levels) };
}
