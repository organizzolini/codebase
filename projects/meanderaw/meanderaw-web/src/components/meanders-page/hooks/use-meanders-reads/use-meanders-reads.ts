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
  return { readLevel, readRows, toApiQuery };
}

// 🔏 Private Functions

/** One page of the headings at a path. */
async function readLevel(
  query: QueryState,
  path: readonly string[],
  read: Readonly<{ signal?: AbortSignal }> = {},
): Promise<QueryLevelAnswer> {
  const { meanders } = await queryApi(
    LevelDocument,
    { query: toApiQuery(query, path) },
    read,
  );

  return {
    headings: meanders.groups?.headings ?? [],
    total: meanders.groups?.pageInfo.total ?? 0,
  };
}

/** One page of the meanders at a path. */
async function readRows(
  query: QueryState,
  path: readonly string[],
  read: Readonly<{ signal?: AbortSignal }> = {},
): Promise<QueryRowsAnswer<MeanderRow>> {
  const { meanders } = await queryApi(
    MeanderRowsDocument,
    { query: toApiQuery(query, path) },
    read,
  );

  return { rows: meanders.meanders ?? [], total: meanders.pageInfo.total };
}

/**
 * The API's query for one heading's page: the state less what only the site
 * keeps, and the heading's path.
 */
function toApiQuery(state: QueryState, path: readonly string[]): QueryInput {
  const { grouping, sorting, viewing: _viewing, ...sent } = state;
  const input = toQueryInput({
    ...sent,
    ...(grouping?.levels.length ? { grouping } : {}),
    ...(sorting?.levels.length ? { sorting } : {}),
  });

  return { ...input, ...(path.length === 0 ? {} : { path: [...path] }) };
}
