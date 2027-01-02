import { toQueryInput } from "@codebase/presentation";

import {
  FacetDocument,
  NumbersDocument,
} from "../../../../graphql/generated/operations";
import { queryApi } from "../../numbers-page.constants";

import type { QueryInput } from "../../../../graphql/generated/operations";
import type { NumberRow } from "../../numbers-page.types";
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
      query: toApiQuery(query),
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
  { path, query }: Readonly<{ path: readonly string[]; query: QueryState }>,
  read?: Readonly<{ signal?: AbortSignal }>,
): Promise<QueryRowsAnswer<NumberRow>> {
  const {
    numbersByPath: [page],
  } = await queryApi(
    NumbersDocument,
    { paths: [[...path]], query: toApiQuery(query) },
    read,
  );

  // Null only above the last facet of a grouping, where no rows are read.
  return { rows: page?.numbers ?? [], total: page?.pageInfo.total ?? 0 };
}

/** The API's query for a page: the state without its view, layout or display. */
function toApiQuery({ viewing: _viewing, ...state }: QueryState): QueryInput {
  return toQueryInput(state);
}
