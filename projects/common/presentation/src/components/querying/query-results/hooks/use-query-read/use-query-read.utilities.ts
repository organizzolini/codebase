import type { QueryFacetPage } from "../../../query-link/query-link.types";
import type {
  QueryFacetAnswer,
  QueryResultsSettings,
  QueryRowsAnswer,
} from "../../query-results.types";
import type { QueryPageRead, QueryReadKey } from "./use-query-read.types";

// 🌎 Public Functions

/** The query options of one page of the headings at a path. */
export function toFacetRead(
  facet: Readonly<QueryFacetPage>,
  settings: Readonly<
    Pick<QueryResultsSettings<never>, "noun" | "readFacet" | "request">
  >,
  path: readonly string[],
): QueryPageRead<QueryFacetAnswer> {
  const { noun, readFacet, request } = settings;

  return {
    queryFn: async ({ signal }) => readFacet(facet.query, path, { signal }),
    queryKey: toReadKey({ facet, kind: "facets", noun, path, request }),
  };
}

/** The key of one facet's page; rows are not read with metrics. */
export function toReadKey(
  read: Readonly<{
    facet: QueryFacetPage;
    kind: QueryReadKey[1];
    noun: string;
    path: readonly string[];
    /** By `toRequest`. */
    request: string;
  }>,
): QueryReadKey {
  const { facet, kind, noun, path, request } = read;
  const { page, query, size } = facet;
  const metrics = kind === "facets" ? (query.selecting?.metrics ?? []) : [];

  return [noun, kind, JSON.stringify([path, metrics, request]), page, size];
}

/** The query options of one page of the rows at a path. */
export function toRowsRead<TRow>(
  facet: Readonly<QueryFacetPage>,
  settings: Readonly<
    Pick<QueryResultsSettings<TRow>, "noun" | "readRows" | "request">
  >,
  path: readonly string[],
): QueryPageRead<QueryRowsAnswer<TRow>> {
  const { noun, readRows, request } = settings;

  return {
    queryFn: async ({ signal }) => readRows(facet.query, path, { signal }),
    queryKey: toReadKey({ facet, kind: "rows", noun, path, request }),
  };
}

// 🔏 Private Functions
