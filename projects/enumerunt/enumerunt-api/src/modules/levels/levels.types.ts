import type { FIELDS, MEASURES, METRICS } from "@codebase/enumerunt-core";
import type { QueryInputValue } from "@codebase/interface";
import type {
  BitmapQuery,
  BitmapSort,
  FilterReference,
  Page,
} from "@codebase/persistence";

// 🏷️ Types

/** A query as the bitmap service takes it. */
export interface BitmapRequest {
  /** The page, as the client numbers it. */
  readonly pagination: { readonly page: number; readonly size: number };

  /** The path opened, the page of rows, and the members' order. */
  readonly position: {
    readonly page: Page;
    readonly path: readonly FilterReference[];
    readonly sort: BitmapSort;
  };

  readonly query: BitmapQuery;

  /** The fields and tags to return; absent means all. */
  readonly selecting?: {
    readonly fields: readonly string[];
    readonly tags: readonly string[];
  };
}

/** A field of the numbers table, from the catalog. */
export type FieldDefinition = (typeof FIELDS)[number];

/** A node of a validated filter tree. */
export type FilterTreeNode = NonNullable<QueryInputValue["filtering"]>["root"];

/** What names and notes one heading's filter. */
export interface HeadingLabel {
  readonly end: null | number;
  readonly group: string;
  readonly name: null | string;
  readonly note: null | string;
  readonly slug: string;
  readonly start: null | number;
  readonly value: null | number;
}

/** A measure, from the catalog. */
export type MeasureDefinition = (typeof MEASURES)[number];

/** A metric, from the catalog. */
export type MetricDefinition = (typeof METRICS)[number];

/** A metric's formula. */
export type MetricNode = MetricDefinition["expression"];
