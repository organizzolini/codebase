import type { FIELDS, MEASURES, METRICS } from "@codebase/enumerrans-core";
import type { QueryInputValue } from "@codebase/interface";

// 🏷️ Types

/** A field of the numbers table, from the catalog. */
export type FieldDefinition = (typeof FIELDS)[number];

/** A node of a validated filter tree. */
export type FilterTreeNode = NonNullable<QueryInputValue["filtering"]>["root"];

/** A measure, from the catalog. */
export type MeasureDefinition = (typeof MEASURES)[number];

/** A metric, from the catalog. */
export type MetricDefinition = (typeof METRICS)[number];

/** A metric's formula. */
export type MetricNode = MetricDefinition["expression"];

/** A validated query, as the two statements read it. */
export interface NumbersQueryRequest {
  /** `group/filter` headings; a level naming none keeps all. */
  readonly chosenHeadings?: readonly string[];
  readonly filter?: FilterTreeNode;
  /** The grouping's slugs, top level first. */
  readonly levels?: readonly string[];
  /** Metric slugs, measured per heading. */
  readonly metrics?: readonly string[];
  readonly page: { readonly limit: number; readonly offset: number };
  /** The `group/filter` headings opened. */
  readonly path?: readonly string[];
  readonly sorting?: readonly NumbersSorting[];
}

/** A sorting level: `count`, `value`, a field or sortable tag. */
export interface NumbersSorting {
  readonly field: string;
  readonly order: "ascending" | "descending";
}

/** A validated query, its view applied. */
export interface QueryRequest {
  /** The page, as the client numbers it. */
  readonly pagination: { readonly page: number; readonly size: number };

  /** What the statements are compiled from. */
  readonly request: NumbersQueryRequest;

  /** The attributes to return; absent means every field and tag. */
  readonly selecting?: NonNullable<QueryInputValue["selecting"]>;
}

/** The tags a row returns. */
export interface TagSelection {
  /** Slugs returned when the number carries them; null for every one. */
  readonly carried: null | string[];
  /** Slugs returned when it carries them or a tag beneath. */
  readonly children: string[];
}
