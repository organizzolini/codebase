import type {
  QueryReadContext,
  QueryResultsShared,
} from "../../query-results.types";

// 🏷️ Types

/** What one level or page of rows is read by. */
export interface QueryPageRead<TAnswer> {
  queryFn: (read: QueryReadContext) => Promise<TAnswer>;
  queryKey: QueryReadKey;
}

/** What a read's answer depends on. */
export type QueryReadKey = readonly [
  noun: string,
  kind: "levels" | "rows",
  /** The path, metrics and request, without its page. */
  scope: string,
  page: number,
  size: number,
];

/** What a key and a page are made from. */
export type QueryReadSettings = Pick<
  QueryResultsShared<never>,
  "noun" | "value"
> & {
  /** The catalog's page sizes. */
  pageSizes?: readonly number[] | undefined;
};

/** What a read holds: its data or its error, or neither yet. */
export interface UseQueryReadResult<TAnswer> {
  /** The answer to what is asked, once it has come. */
  data: TAnswer | undefined;
  /** What the read failed with, once it has. */
  error: Error | undefined;
  /** Whether the read for what is asked has yet to come. */
  isLoading: boolean;
  /** Asks a failed read again. */
  retry: () => void;
  /** How many there are, from any page held of this query. */
  total: number | undefined;
}
