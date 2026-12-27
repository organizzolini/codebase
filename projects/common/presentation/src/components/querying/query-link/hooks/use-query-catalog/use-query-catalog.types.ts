import type {
  AttributeIndex,
  AttributeStrip,
} from "../../../query-bar/components/attribute-menu/attribute-menu.types";
import type {
  QueryBarStripProperties,
  QueryCatalog,
  QueryCatalogLimits,
  QueryCatalogOption,
  QueryFilterRule,
  QuerySliceKey,
  QueryState,
} from "../../../query-bar/query-bar.types";
import type { QueryPagerProperties } from "../../../query-pager/query-pager";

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
  toPager: (
    options: Readonly<QueryBarStripProperties & { total?: number | undefined }>,
  ) => Omit<QueryPagerProperties, "className">;
  toRankedQuery: (next: QueryState) => QueryState;
}
