import type {
  AttributeIndex,
  AttributeStrip,
} from "../../../query-bar/components/attribute-menu/attribute-menu.types";
import type {
  QueryCatalog,
  QueryCatalogLimits,
  QueryCatalogOption,
  QuerySliceKey,
} from "../../../query-bar/query-bar.types";
import type {
  QueryFilterRule,
  QueryState,
} from "../../components/query-language/query-language.types";

// 🏷️ Types

/** The catalog's readings and writes. */
export interface UseQueryCatalogResult {
  countFilterNodes: (rules: readonly QueryFilterRule[]) => number;
  findOption: (
    options: readonly QueryCatalogOption[],
    slug: string,
  ) => QueryCatalogOption | undefined;
  listNamedAttributes: (
    value: QueryState,
    skipped?: readonly string[],
  ) => string[];
  listUnloaded: (catalog: QueryCatalog) => ReadonlySet<string>;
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
  toCaps: (
    limits: QueryCatalogLimits | undefined,
    strip: AttributeStrip,
  ) => { maximum: number | undefined; reach: number | undefined };
  toFilterLimitReason: (maximum: number) => string;
  toFirstPage: <TSize extends number>(
    pagination: undefined | { page: number; size: TSize },
    standard?: TSize,
  ) => undefined | { page: number; size: TSize };
  toOverReason: (
    options: {
      index: AttributeIndex;
      maximum?: number | undefined;
      query: QueryState;
      /** The most attributes a sorting reaches, its roots expanded. */
      reach?: number | undefined;
      strip: AttributeStrip;
    },
    next: QueryState,
    counts: readonly [number, number],
  ) => string | undefined;
  toRankedQuery: (next: QueryState) => QueryState;
  toStatedFacets: <TFacet>(
    facets?: readonly TFacet[],
    standard?: readonly TFacet[],
  ) => undefined | { facets: TFacet[] };
}
