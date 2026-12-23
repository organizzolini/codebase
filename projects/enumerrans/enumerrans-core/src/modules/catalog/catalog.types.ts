// 🏷️ Types

import type { TagSlug } from "../classify/classify.types";

/** A root, or any tag a number can carry. */
export type CatalogTagSlug = RootTagSlug | TagSlug;

/** The tags that sit under the aliquot or quasi-aliquot roots. */
export type FateTagSlug =
  | "aliquot-fate"
  | "amicable"
  | "aspiring"
  | "betrothed"
  | "quasi-aliquot-fate"
  | "quasi-aspiring"
  | "quasi-perfect"
  | "quasi-sociable"
  | "quasi-socially-aspiring"
  | "quasi-terminates"
  | "quasi-unresolved"
  | "sociable"
  | "socially-aspiring"
  | "terminates"
  | "unresolved";

/** A field: one value per number, stored in a column of `numbers`. */
export interface FieldDefinition {
  readonly column: string;
  /** Whether its values may fall between whole numbers. */
  readonly isFractional?: boolean;
  readonly name: string;
  readonly note: string;
  readonly oeis: readonly string[];
  readonly slug: FieldSlug;
}

/** A numbers column that holds one value per number. */
export type FieldSlug =
  | "abundancy"
  | "abundancy-denominator"
  | "abundancy-numerator"
  | "aliquot-length"
  | "aliquot-sum"
  | "bi-unitary-divisor-sum"
  | "divisor-count"
  | "divisor-sum"
  | "infinitary-divisor-sum"
  | "quasi-aliquot-length"
  | "quasi-aliquot-sum"
  | "unitary-aliquot-sum"
  | "unitary-divisor-count"
  | "unitary-divisor-sum";

/** A way to slice the numbers, with its menu flags. */
export interface GroupDefinition {
  /** The next coarser group in the chain. */
  readonly coarser?: GroupSlug;
  /** The field a field group reads. */
  readonly field?: FieldSlug;
  readonly isFilterable: boolean;
  readonly isGroupable: boolean;
  readonly isSelectable: boolean;
  readonly isSortable: boolean;
  readonly kind: GroupKind;
  readonly name: string;
  /** The tags among `tags` whose filters are not headings. */
  readonly nestedTags?: readonly TagSlug[];
  readonly note: string;
  readonly rank: number;
  readonly slug: GroupSlug;
  /** A tag group's filters, one per tag, in order. */
  readonly tags?: readonly TagSlug[];
  /** The bucket size of a range group. */
  readonly width?: number;
}

/** How a group slices the numbers. */
export type GroupKind = "field-range" | "field-value" | "number-range" | "tag";

/** Every group slug. */
export type GroupSlug =
  | "abundance"
  | "abundancy-by-0-1"
  | "abundancy-by-0-5"
  | "abundancy-by-1"
  | "abundancy-records"
  | "aliquot-fate"
  | "aliquot-length-value"
  | "aliquot-sum-by-100"
  | "aliquot-sum-by-1000"
  | "divisor-count-value"
  | "divisor-sum-by-100"
  | "divisor-sum-by-1000"
  | "friendliness"
  | "number-hundreds"
  | "number-tens"
  | "number-thousands"
  | "perfection-family"
  | "primality"
  | "quasi-aliquot-fate"
  | "quasi-aliquot-length-value"
  | "quasi-untouchable"
  | "unitary-divisor-count-value"
  | "untouchable";

/** A total over a set of numbers, shaped like caelundas' measures. */
export interface MeasureDefinition {
  readonly aggregate: "max" | "sum" | null;
  readonly expression: null | string;
  readonly icon: string;
  readonly name: string;
  readonly note: string;
  readonly predicate: null | string;
  readonly rank: number;
  readonly slug: MeasureSlug;
  readonly unit: "count" | "none";
}

/** The numbers a measure reads, one of the seeded catalog measures. */
export type MeasureSlug =
  | "count"
  | "max-divisor-count"
  | "sum-aliquot-sum"
  | "sum-divisor-sum";

/** A number the interface shows, as a formula over measures. */
export interface MetricDefinition {
  readonly expression: MetricNode;
  readonly icon: string;
  readonly name: string;
  readonly note: string;
  readonly rank: number;
  readonly slug: MetricSlug;
  readonly unit: "count" | "none";
}

/** A metric node: a measure, or an operator over operands. */
export type MetricNode =
  | { readonly kind: "measure"; readonly measure: MeasureSlug }
  | {
      readonly kind: "operator";
      readonly operands: readonly MetricNode[];
      readonly operator: "divide";
    };

/** Every metric slug. */
export type MetricSlug = "mean-aliquot-sum" | "mean-divisor-sum";

/** An OEIS sequence a tag or field cites. */
export interface OeisSequence {
  readonly id: string;
  readonly name: string;
  readonly note: string;
  readonly rank: number;
}

/** A tag with no parent that also has its own tag group. */
export type RootTagSlug =
  | "abundance"
  | "abundancy-records"
  | "aliquot-fate"
  | "friendliness"
  | "perfection-family"
  | "primality"
  | "quasi-aliquot-fate"
  | "quasi-untouchable"
  | "untouchable";

/** A tag, its DAG place and the OEIS IDs it cites. */
export interface TagDefinition {
  readonly name: string;
  readonly note: string;
  readonly oeis: readonly string[];
  /** The tags it sits under. */
  readonly parents: readonly CatalogTagSlug[];
  readonly rank: number;
  readonly slug: CatalogTagSlug;
}
