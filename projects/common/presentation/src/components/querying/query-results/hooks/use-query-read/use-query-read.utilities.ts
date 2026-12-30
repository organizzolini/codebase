import type { QueryLevelPage } from "../../../query-link/query-link.types";
import type {
  QueryLevelAnswer,
  QueryResultsSettings,
  QueryRowsAnswer,
} from "../../query-results.types";
import type { QueryPageRead, QueryReadKey } from "./use-query-read.types";

// 🌎 Public Functions

/** The query options of one page of the headings at a path. */
export function toLevelRead(
  level: Readonly<QueryLevelPage>,
  settings: Readonly<
    Pick<QueryResultsSettings<never>, "noun" | "readLevel" | "request">
  >,
  path: readonly string[],
): QueryPageRead<QueryLevelAnswer> {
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
export function toRowsRead<TRow>(
  level: Readonly<QueryLevelPage>,
  settings: Readonly<
    Pick<QueryResultsSettings<TRow>, "noun" | "readRows" | "request">
  >,
  path: readonly string[],
): QueryPageRead<QueryRowsAnswer<TRow>> {
  const { noun, readRows, request } = settings;

  return {
    queryFn: async ({ signal }) => readRows(level.query, path, { signal }),
    queryKey: toReadKey({ kind: "rows", level, noun, path, request }),
  };
}

// 🔏 Private Functions
