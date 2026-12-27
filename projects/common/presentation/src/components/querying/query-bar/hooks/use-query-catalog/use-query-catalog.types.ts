import type { QueryStripFold } from "../../../query-strip/query-strip.types";
import type {
  AnyQueryCatalog,
  AttributeCatalog,
  QueryAttribute,
  QueryBarStripProperties,
  QueryCatalogOption,
  QueryFilterRule,
  QueryFoldableStrip,
  QueryNumberOperator,
  QueryPickChanges,
  QueryRangeLimits,
  QuerySliceKey,
  QueryState,
} from "../../query-bar.types";

// 🏷️ Types

/** DOCT:use-query-catalog */
export interface UseQueryCatalogResult {
  countFilterNodes: (rules: readonly QueryFilterRule[]) => number;
  findDiscrete: (
    attributes: readonly QueryAttribute[],
    slug: string,
  ) => QueryAttribute | undefined;
  findNumberLimits: (
    attributes: readonly QueryAttribute[],
    field: string,
  ) =>
    | (QueryRangeLimits & {
        operators?: readonly QueryNumberOperator[] | undefined;
      })
    | undefined;
  findOption: (
    options: readonly QueryCatalogOption[],
    slug: string,
  ) => QueryCatalogOption | undefined;
  isAttributeCatalog: (catalog: AnyQueryCatalog) => catalog is AttributeCatalog;
  listNamedAttributes: (
    value: QueryState,
    skipped?: readonly string[],
  ) => string[];
  listOffered: (
    attributes: readonly QueryAttribute[],
    strip: QueryAttribute["strips"][number],
  ) => QueryAttribute[];
  listUnloaded: (catalog: AnyQueryCatalog) => ReadonlySet<string>;
  nameOf: (options: readonly QueryCatalogOption[], slug: string) => string;
  noteFailures: (
    requested: Set<string>,
    before: readonly string[],
    after: readonly string[],
  ) => void;
  setSlice: <K extends QuerySliceKey>(
    value: QueryState,
    key: K,
    slice: QueryState[K],
  ) => QueryState;
  toChanges: (
    previous: readonly string[],
    next: readonly string[],
  ) => QueryPickChanges;
  toFilterLimitReason: (maximum: number) => string;
  toFold: (
    properties: Readonly<Pick<QueryBarStripProperties, "onChange" | "value">>,
    strip: QueryFoldableStrip,
  ) => QueryStripFold;
  toRankedQuery: (next: QueryState) => QueryState;
}
