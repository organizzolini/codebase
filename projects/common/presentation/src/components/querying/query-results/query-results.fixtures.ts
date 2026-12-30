import { QueryClientProvider } from "@tanstack/react-query";
import { createElement, Fragment } from "react";

import { BARE_ATTRIBUTE } from "../query-bar/query-bar.constants";
import {
  toDefaultPageSize,
  toQueryInput,
} from "../query-bar/query-bar.utilities";
import { createQueryClient } from "../query-client/query-client.utilities";
import { toLevelPage } from "../query-link/query-link.utilities";

import {
  toLevelRead,
  toRowsRead,
} from "./hooks/use-query-read/use-query-read.utilities";
import { toRequest } from "./query-results.utilities";

import type { QueryCatalog, QueryState } from "../query-bar/query-bar.types";
import type {
  QueryPageRead,
  QueryReadSettings,
} from "./hooks/use-query-read/use-query-read.types";
import type {
  QueryHeading,
  QueryLevelAnswer,
  QueryResultsMemory,
  QueryResultsSettings,
  QueryResultsShared,
  QueryRowsAnswer,
} from "./query-results.types";
import type { QueryClient } from "@tanstack/react-query";
import type { ReactElement, ReactNode } from "react";

/** The fake reads, and what steers them. */
export interface FakeReads {
  /** How many headings a group has instead of its own, and rows there are. */
  counts: { headings?: number; rows: number };
  fail: (message: string) => void;
  /** Holds every read asked from now until the returned function is called. */
  hold: () => () => void;
  levelRequests: FakeRequest[];
  /** Lets reads asked from now through, those held still held. */
  pass: () => void;
  readLevel: QueryResultsShared<Item>["readLevel"];
  readRows: QueryResultsShared<Item>["readRows"];
  recover: () => void;
  rowRequests: FakeRequest[];
}

/** One read the fake was asked for. */
export interface FakeRequest {
  path: readonly string[];
  query: QueryState;
  signal: AbortSignal;
}

/** One thing the fake results hold. */
export interface Item {
  id: string;
  weight: number;
}

/** The headings of each group. */
const GROUPS: Readonly<Record<string, readonly string[]>> = {
  color: ["red", "blue"],
  shape: ["round", "square"],
};

export const CATALOG: QueryCatalog = {
  attributes: ["Color", "Shape"].map((name) => ({
    ...BARE_ATTRIBUTE,
    isGroupable: true,
    name,
    slug: name.toLowerCase(),
  })),
  displays: [],
  layouts: [],
  metrics: [{ name: "Mean weight", slug: "mean-weight" }],
  views: [],
};

export const COLUMNS = [
  { name: "Item", slug: "item" },
  { name: "Weight", slug: "weight" },
];

/** An item as a card. */
export function renderCard(item: Item): ReactElement {
  return createElement("article", null, item.id);
}

/** An item's cells, a row header first. */
export function renderCells(item: Item): ReactElement {
  return createElement(
    Fragment,
    null,
    createElement("th", { scope: "row" }, item.id),
    createElement("td", null, item.weight),
  );
}

/** A read of headings and rows, which can be held back or made to fail. */
export function serveReads(): FakeReads {
  const levelRequests: FakeRequest[] = [];
  const rowRequests: FakeRequest[] = [];
  const counts: FakeReads["counts"] = { rows: 3 };
  let gate = Promise.resolve();
  let failure: string | undefined;

  /** Answers once the gate open when it was asked opens. */
  async function answer<TAnswer>(given: TAnswer): Promise<TAnswer> {
    const message = failure;

    await gate;
    if (message !== undefined) throw new Error(message);

    return given;
  }

  const readLevel: FakeReads["readLevel"] = async (query, path, { signal }) => {
    levelRequests.push({ path, query, signal });

    return answer(toLevel(query, path, counts.headings));
  };
  const readRows: FakeReads["readRows"] = async (query, path, { signal }) => {
    rowRequests.push({ path, query, signal });

    return answer(toRows(query, counts.rows));
  };

  return {
    counts,
    fail: (message) => {
      failure = message;
    },
    hold: () => {
      let open: (() => void) | undefined;
      gate = new Promise((resolve) => {
        open = resolve;
      });

      return () => {
        gate = Promise.resolve();
        open?.();
      };
    },
    levelRequests,
    pass: () => {
      gate = Promise.resolve();
    },
    readLevel,
    readRows,
    recover: () => {
      failure = undefined;
    },
    rowRequests,
  };
}

/** Reads one page of the headings at a path as the drawn results do. */
export function toLevelOptions(
  settings: Readonly<
    Pick<QueryResultsShared<never>, "readLevel"> & QueryReadSettings
  >,
  path: readonly string[],
): QueryPageRead<QueryLevelAnswer> {
  const defaultPageSize = toDefaultPageSize(settings.pageSizes);
  const request = toRequest(toQueryInput(settings.value));

  const level = toLevelPage(settings.value, path, defaultPageSize);

  return toLevelRead(level, { ...settings, request }, path);
}

/** An empty memory of one page of results. */
export function toMemory(): QueryResultsMemory {
  return { drawn: new Map(), kept: new Set(), opened: new Set() };
}

/** Reads one page of the rows at a path as the drawn results do. */
export function toRowsOptions<TRow>(
  settings: Readonly<
    Pick<QueryResultsShared<TRow>, "readRows"> & QueryReadSettings
  >,
  path: readonly string[],
): QueryPageRead<QueryRowsAnswer<TRow>> {
  const defaultPageSize = toDefaultPageSize(settings.pageSizes);
  const request = toRequest(toQueryInput(settings.value));

  const level = toLevelPage(settings.value, path, defaultPageSize);

  return toRowsRead(level, { ...settings, request }, path);
}

/** What a level is drawn with, over fake reads. */
export function toSettings(
  reads: FakeReads,
  overrides: Partial<QueryResultsSettings<Item>> = {},
): QueryResultsSettings<Item> {
  const value = overrides.value ?? { display: [], layout: "list" };

  return {
    columnCount: COLUMNS.length + (overrides.detail === undefined ? 0 : 1),
    columns: COLUMNS,
    defaultPageSize: 50,
    depth: 0,
    layout: "list",
    metrics: CATALOG.metrics ?? [],
    noun: "items",
    onChange: () => {},
    readLevel: reads.readLevel,
    readRows: reads.readRows,
    renderCard,
    renderCells,
    request: toRequest(toQueryInput(value)),
    results: toMemory(),
    rowKey: (item) => item.id,
    value,
    ...overrides,
  };
}

/** What gives a component under test the query client its reads go through. */
export function withClient(
  client: QueryClient = createQueryClient(),
): (properties: Readonly<{ children: ReactNode }>) => ReactElement {
  return ({ children }) =>
    createElement(QueryClientProvider, { client }, children);
}

/** One page of the headings at a path. */
function toLevel(
  query: QueryState,
  path: readonly string[],
  headingCount: number | undefined,
): QueryLevelAnswer {
  const group = query.grouping?.levels[path.length] ?? "";
  const names = [...(GROUPS[group] ?? [])];
  const { page, size } = query.pagination ?? { page: 1, size: 50 };
  const headings: QueryHeading[] = [];
  const metrics: QueryHeading["metrics"][number][] = [];

  // Loops rather than callbacks keep the call stacks shallow.
  if (headingCount !== undefined) {
    names.length = 0;
    for (let index = 0; index < headingCount; index += 1) {
      names.push(`${group}${index}`);
    }
  }
  for (const slug of query.selecting?.metrics ?? []) {
    metrics.push({ slug, value: 7 / 3 });
  }
  for (const name of names.slice((page - 1) * size, page * size)) {
    headings.push({ count: 2, filter: `${group}/${name}`, metrics, name });
  }

  return { headings, total: names.length };
}

/** One page of rows. */
function toRows(
  query: QueryState,
  total: number,
): { rows: Item[]; total: number } {
  const { page, size } = query.pagination ?? { page: 1, size: 50 };
  const first = (page - 1) * size;
  const rows: Item[] = [];

  for (let index = 0; index < Math.min(size, total - first); index += 1) {
    rows.push({ id: `item-${first + index + 1}`, weight: index });
  }

  return { rows, total };
}
