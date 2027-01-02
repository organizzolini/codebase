import { QueryClientProvider } from "@tanstack/react-query";
import { createElement, Fragment } from "react";

import { BARE_ATTRIBUTE } from "../query-bar/query-bar.constants";
import {
  toDefaultPageSize,
  toQueryInput,
} from "../query-bar/query-bar.utilities";
import { createQueryClient } from "../query-client/query-client.utilities";
import { toFacetPage } from "../query-link/query-link.utilities";

import {
  toFacetRead,
  toRowsRead,
} from "./hooks/use-query-read/use-query-read.utilities";
import { toRequest } from "./query-results.utilities";

import type {
  QueryCatalog,
  QueryCatalogOption,
} from "../query-bar/query-bar.types";
import type { QueryState } from "../query-link/components/query-language/query-language.types";
import type {
  QueryPageRead,
  QueryReadSettings,
} from "./hooks/use-query-read/use-query-read.types";
import type {
  QueryFacetAnswer,
  QueryHeading,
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
  facetRequests: FakeRequest[];
  fail: (message: string) => void;
  /** Holds every read asked from now until the returned function is called. */
  hold: () => () => void;
  /** Lets reads asked from now through, those held still held. */
  pass: () => void;
  readFacet: QueryResultsShared<Item>["readFacet"];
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

/** An item's cells, a row header first, then its weight where that is a column. */
export function renderCells(
  item: Item,
  _isOpen: boolean,
  columns: readonly QueryCatalogOption[],
): ReactElement {
  return createElement(
    Fragment,
    null,
    createElement("th", { scope: "row" }, item.id),
    columns.some(({ slug }) => slug === "weight")
      ? createElement("td", null, item.weight)
      : null,
  );
}

/** A read of headings and rows, which can be held back or made to fail. */
export function serveReads(): FakeReads {
  const facetRequests: FakeRequest[] = [];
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

  const readFacet: FakeReads["readFacet"] = async (query, path, { signal }) => {
    facetRequests.push({ path, query, signal });

    return answer(toFacet(query, path, counts.headings));
  };
  const readRows: FakeReads["readRows"] = async (query, path, { signal }) => {
    rowRequests.push({ path, query, signal });

    return answer(toRows(query, counts.rows));
  };

  return {
    counts,
    facetRequests,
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
    pass: () => {
      gate = Promise.resolve();
    },
    readFacet,
    readRows,
    recover: () => {
      failure = undefined;
    },
    rowRequests,
  };
}

/** Reads one page of the headings at a path as the drawn results do. */
export function toFacetOptions(
  settings: Readonly<
    Pick<QueryResultsShared<never>, "readFacet"> & QueryReadSettings
  >,
  path: readonly string[],
): QueryPageRead<QueryFacetAnswer> {
  const defaultPageSize = toDefaultPageSize(settings.pageSizes);
  const request = toRequest(toQueryInput(settings.value));

  const facet = toFacetPage(settings.value, path, defaultPageSize);

  return toFacetRead(facet, { ...settings, request }, path);
}

/** An empty memory of one page of results. */
export function toMemory(): QueryResultsMemory {
  return {
    drawn: new Map(),
    kept: new Set(),
    opened: new Set(),
    widths: new Map(),
  };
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

  const facet = toFacetPage(settings.value, path, defaultPageSize);

  return toRowsRead(facet, { ...settings, request }, path);
}

/** What a facet is drawn with, over fake reads. */
export function toSettings(
  reads: FakeReads,
  overrides: Partial<QueryResultsSettings<Item>> = {},
): QueryResultsSettings<Item> {
  const value = overrides.value ?? { display: [], layout: "list" };

  return {
    attributes: CATALOG.attributes,
    columnCount: COLUMNS.length + (overrides.detail === undefined ? 0 : 1),
    columns: COLUMNS,
    defaultPageSize: 50,
    depth: 0,
    layout: "list",
    metrics: CATALOG.metrics ?? [],
    noun: "items",
    onChange: () => {},
    readFacet: reads.readFacet,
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
function toFacet(
  query: QueryState,
  path: readonly string[],
  headingCount: number | undefined,
): QueryFacetAnswer {
  const group = query.grouping?.facets[path.length] ?? "";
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
