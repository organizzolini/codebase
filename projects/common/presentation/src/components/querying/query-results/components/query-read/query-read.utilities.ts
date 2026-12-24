import {
  toDefaultPageSize,
  toQueryInput,
} from "../../../query-bar/query-bar.utilities";
import { toLevelPage } from "../../../query-link/query-link.utilities";
import { toRequest } from "../../query-results.utilities";

import type { QueryLevelPage } from "../../../query-link/query-link.types";
import type {
  QueryLevelAnswer,
  QueryResultsSettings,
  QueryResultsShared,
  QueryRowsAnswer,
} from "../../query-results.types";
import type {
  QueryReadKey,
  QueryReadOptions,
  QueryReadSettings,
} from "./query-read.types";
import type { QueryClient } from "@tanstack/react-query";

// 🌎 Public Functions

/** The total of a level or its rows, from any page of it the client holds. */
export function findPageTotal(
  client: QueryClient,
  queryKey: QueryReadKey,
): number | undefined {
  // Without its page and size: every page has the same total.
  const pages = client.getQueriesData<{ total: number }>({
    queryKey: queryKey.slice(0, 3),
  });

  // A loop rather than a callback keeps the call stacks shallow.
  for (const [, answer] of pages) {
    if (answer !== undefined) return answer.total;
  }

  return undefined;
}

/** The query options of one page of the headings at a path. */
export function toLevelOptions(
  settings: Readonly<
    Pick<QueryResultsShared<never>, "readLevel"> & QueryReadSettings
  >,
  path: readonly string[],
): QueryReadOptions<QueryLevelAnswer> {
  const defaultPageSize = toDefaultPageSize(settings.pageSizes);
  const request = toRequest(toQueryInput(settings.value));

  const level = toLevelPage(settings.value, path, defaultPageSize);

  return toLevelRead(level, { ...settings, request }, path);
}

/** As `toLevelOptions`, for a page and request already made. */
export function toLevelRead(
  level: Readonly<QueryLevelPage>,
  settings: Readonly<
    Pick<QueryResultsSettings<never>, "noun" | "readLevel" | "request">
  >,
  path: readonly string[],
): QueryReadOptions<QueryLevelAnswer> {
  const { noun, readLevel, request } = settings;

  return {
    queryFn: async ({ signal }) => readLevel(level.query, path, { signal }),
    queryKey: toReadKey({ kind: "levels", level, noun, path, request }),
  };
}

/** The key of one level's page; rows are not read with metrics. */
export function toReadKey(
  read: Readonly<{
    kind: QueryReadKey[1];
    level: QueryLevelPage;
    noun: string;
    path: readonly string[];
    /** By `toRequest`. */
    request: string;
  }>,
): QueryReadKey {
  const { kind, level, noun, path, request } = read;
  const { page, query, size } = level;
  const metrics = kind === "levels" ? (query.selecting?.metrics ?? []) : [];

  return [noun, kind, JSON.stringify([path, metrics, request]), page, size];
}

/** The query options of one page of the rows at a path. */
export function toRowsOptions<TRow>(
  settings: Readonly<
    Pick<QueryResultsShared<TRow>, "readRows"> & QueryReadSettings
  >,
  path: readonly string[],
): QueryReadOptions<QueryRowsAnswer<TRow>> {
  const defaultPageSize = toDefaultPageSize(settings.pageSizes);
  const request = toRequest(toQueryInput(settings.value));

  const level = toLevelPage(settings.value, path, defaultPageSize);

  return toRowsRead(level, { ...settings, request }, path);
}

/** As `toRowsOptions`, for a page and request already made. */
export function toRowsRead<TRow>(
  level: Readonly<QueryLevelPage>,
  settings: Readonly<
    Pick<QueryResultsSettings<TRow>, "noun" | "readRows" | "request">
  >,
  path: readonly string[],
): QueryReadOptions<QueryRowsAnswer<TRow>> {
  const { noun, readRows, request } = settings;

  return {
    queryFn: async ({ signal }) => readRows(level.query, path, { signal }),
    queryKey: toReadKey({ kind: "rows", level, noun, path, request }),
  };
}

// 🔏 Private Functions
