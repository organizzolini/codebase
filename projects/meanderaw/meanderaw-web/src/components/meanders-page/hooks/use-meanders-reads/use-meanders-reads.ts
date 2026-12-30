import { toQueryInput } from "@codebase/presentation";

import {
  LevelDocument,
  MeanderRowsDocument,
} from "../../../../graphql/generated/operations";
import { queryApi } from "../../meanders-page.constants";

import type { QueryInput } from "../../../../graphql/generated/operations";
import type { MeanderRow } from "../../meanders-page.types";
import type { UseMeandersReadsResult } from "./use-meanders-reads.types";
import type {
  QueryLevelAnswer,
  QueryRowsAnswer,
  QueryState,
} from "@codebase/presentation";

// 🧩 Hook

/**
 * Reads the meanders' pages of headings and rows.
 */
export function useMeandersReads(): UseMeandersReadsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { readLevel, readRows };
}

// 🔏 Private Functions

/** One page of the headings at a path. */
async function readLevel(
  query: QueryState,
  path: readonly string[],
  read: Readonly<{ signal?: AbortSignal }> = {},
): Promise<QueryLevelAnswer> {
  const {
    meandersByPath: [page],
  } = await queryApi(
    LevelDocument,
    { paths: [[...path]], query: toApiQuery(query) },
    read,
  );

  return {
    headings: page?.groups?.headings ?? [],
    total: page?.groups?.pageInfo.total ?? 0,
  };
}

/** One page of the meanders at a path. */
async function readRows(
  query: QueryState,
  path: readonly string[],
  read: Readonly<{ signal?: AbortSignal }> = {},
): Promise<QueryRowsAnswer<MeanderRow>> {
  const {
    meandersByPath: [page],
  } = await queryApi(
    MeanderRowsDocument,
    { paths: [[...path]], query: toApiQuery(query) },
    read,
  );

  return { rows: page?.meanders ?? [], total: page?.pageInfo.total ?? 0 };
}

/** The API's query for a page: the state less what only the site keeps. */
function toApiQuery(state: QueryState): QueryInput {
  const { grouping, sorting, viewing: _viewing, ...sent } = state;

  return toQueryInput({
    ...sent,
    ...(grouping?.levels.length ? { grouping } : {}),
    ...(sorting?.levels.length ? { sorting } : {}),
  });
}
