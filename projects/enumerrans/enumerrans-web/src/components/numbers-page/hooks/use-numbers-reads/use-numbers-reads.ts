import { toQueryInput } from "@codebase/presentation";

import {
  FacetDocument,
  NumbersDocument,
} from "../../../../graphql/generated/operations";
import { queryApi } from "../../numbers-page.constants";

import type { QueryInput } from "../../../../graphql/generated/operations";
import type { NumberRow, NumbersCatalogView } from "../../numbers-page.types";
import type { UseNumbersReadsResult } from "./use-numbers-reads.types";
import type {
  QueryFacetAnswer,
  QueryRowsAnswer,
  QueryState,
} from "@codebase/presentation";

// 🧩 Hook

/**
 * Reads the numbers' pages of headings and rows.
 */
export function useNumbersReads(): UseNumbersReadsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { readFacet, readRows };
}

// 🔏 Private Functions

/** One page of the headings at a path, with the metrics selected. */
async function readFacet(
  views: readonly NumbersCatalogView[],
  { path, query }: Readonly<{ path: readonly string[]; query: QueryState }>,
  read?: Readonly<{ signal?: AbortSignal }>,
): Promise<QueryFacetAnswer> {
  const {
    numbersByPath: [page],
  } = await queryApi(
    FacetDocument,
    {
      metrics: [...(query.selecting?.metrics ?? [])],
      paths: [[...path]],
      query: toApiQuery(views, query),
    },
    read,
  );

  const groups = page?.groups;

  // Null only at the last facet of a grouping, where no headings are read.
  return {
    headings: groups?.headings ?? [],
    total: groups?.pageInfo.total ?? 0,
  };
}

/** One page of the numbers at a path. */
async function readRows(
  views: readonly NumbersCatalogView[],
  { path, query }: Readonly<{ path: readonly string[]; query: QueryState }>,
  read?: Readonly<{ signal?: AbortSignal }>,
): Promise<QueryRowsAnswer<NumberRow>> {
  const {
    numbersByPath: [page],
  } = await queryApi(
    NumbersDocument,
    { paths: [[...path]], query: toApiQuery(views, query) },
    read,
  );

  // Null only above the last facet of a grouping, where no rows are read.
  return { rows: page?.numbers ?? [], total: page?.pageInfo.total ?? 0 };
}

/** The link's query with what its view sets where it names nothing, and no view. */
function resolveView(
  views: readonly NumbersCatalogView[],
  { viewing, ...query }: QueryState,
): QueryState {
  const view = views.find(({ slug }) => slug === viewing?.view);

  return view === undefined
    ? query
    : {
        ...query,
        grouping: query.grouping ?? { facets: view.grouping },
        selecting: query.selecting ?? view.selecting ?? undefined,
        sorting: query.sorting ?? view.sorting,
      };
}

/**
 * The API's query for a page: the state without layout or display, and what its
 * view sets resolved.
 */
function toApiQuery(
  views: readonly NumbersCatalogView[],
  state: QueryState,
): QueryInput {
  return toQueryInput(resolveView(views, state));
}
