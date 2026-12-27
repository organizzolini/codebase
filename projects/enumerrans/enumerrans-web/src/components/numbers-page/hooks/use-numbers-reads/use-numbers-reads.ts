import { toQueryInput } from "@codebase/presentation";

import {
  LevelDocument,
  NumbersDocument,
} from "../../../../graphql/generated/operations";
import { queryApi } from "../../numbers-page.constants";

import type { QueryInput } from "../../../../graphql/generated/operations";
import type { NumberRow, NumbersCatalogView } from "../../numbers-page.types";
import type { UseNumbersReadsResult } from "./use-numbers-reads.types";
import type {
  QueryLevelAnswer,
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
  return { readLevel, readRows, toApiQuery };
}

// 🔏 Private Functions

/** One page of the headings at a path, with the metrics selected. */
async function readLevel(
  views: readonly NumbersCatalogView[],
  { path, query }: Readonly<{ path: readonly string[]; query: QueryState }>,
  read: Readonly<{ signal?: AbortSignal }> = {},
): Promise<QueryLevelAnswer> {
  const { numbers } = await queryApi(
    LevelDocument,
    {
      metrics: [...(query.selecting?.metrics ?? [])],
      query: toApiQuery(views, query, path),
    },
    read,
  );

  // Null only at the last level of a grouping, where no headings are read.
  return {
    headings: numbers.groups?.headings ?? [],
    total: numbers.groups?.pageInfo.total ?? 0,
  };
}

/** One page of the numbers at a path. */
async function readRows(
  views: readonly NumbersCatalogView[],
  { path, query }: Readonly<{ path: readonly string[]; query: QueryState }>,
  read: Readonly<{ signal?: AbortSignal }> = {},
): Promise<QueryRowsAnswer<NumberRow>> {
  const { numbers } = await queryApi(
    NumbersDocument,
    { query: toApiQuery(views, query, path) },
    read,
  );

  // Null only above the last level of a grouping, where no rows are read.
  return { rows: numbers.numbers ?? [], total: numbers.pageInfo.total };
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
        grouping: query.grouping ?? { levels: view.grouping },
        selecting: query.selecting ?? view.selecting ?? undefined,
        sorting: query.sorting ?? view.sorting,
      };
}

/**
 * The API's query for one heading's page: the state without layout or display,
 * what its view sets resolved, and the path.
 */
function toApiQuery(
  views: readonly NumbersCatalogView[],
  state: QueryState,
  path: readonly string[],
): QueryInput {
  const input = toQueryInput(resolveView(views, state));

  return { ...input, ...(path.length === 0 ? {} : { path: [...path] }) };
}
