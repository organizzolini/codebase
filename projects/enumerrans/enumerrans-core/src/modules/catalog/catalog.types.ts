// 🏷️ Types

import type { TagSlug } from "../classify/classify.types";

/** What a reader groups, sorts or filters by. */
export type AttributeDefinition = (
  | {
      /** Whether no number holds two of its values. */
      readonly isExclusive?: true;
      readonly values: readonly CatalogTagSlug[];
    }
  | {
      readonly field: FieldSlug;
      /** The bucket sets its numbers group by. */
      readonly groupingSteps: readonly BucketSlug[];
      /** Whether a query naming no selection returns it. */
      readonly isSelectingDefault?: true;
    }
) & {
  readonly name: string;
  readonly note: string;
  /** Its place in the menus. */
  readonly order: number;
  readonly root: RootSlug;
  readonly slug: AttributeSlug;
};

/** An attribute's slug; a number attribute takes its field's. */
export type AttributeSlug =
  | "abundance"
  | "abundant-type"
  | "aliquot-fate"
  | "chosen-divisor-type"
  | "divisor-average-type"
  | "divisor-rich"
  | "exact-ratio-type"
  | "friendliness"
  | "loop-type"
  | "magnitude"
  | "near-miss-type"
  | "perfection-type"
  | "primality"
  | "prime-type"
  | "quasi-abundance"
  | "quasi-aliquot-fate"
  | "quasi-loop-type"
  | "quasi-touchability"
  | "ratio-type"
  | "touchability"
  | FieldSlug;

/** A tag that no number carries, only its descendants. */
export type BranchTagSlug =
  | "abundance"
  | "aliquot"
  | "aliquot-fate"
  | "chosen-divisors"
  | "divisor-averages"
  | "divisor-rich"
  | "exact-ratio"
  | "friendliness"
  | "in-a-loop"
  | "in-a-quasi-loop"
  | "joins-a-loop"
  | "joins-a-quasi-loop"
  | "magnitude"
  | "near-misses"
  | "perfection"
  | "primality"
  | "quasi-abundance"
  | "quasi-aliquot"
  | "quasi-aliquot-fate"
  | "quasi-touchability"
  | "touchability";

/** A bucket's bounds, excluding `end`; the lowest has no `start`. */
export interface BucketBounds {
  readonly end: number;
  readonly start?: number;
}

/** A way of bucketing a field: equal steps, or powers of ten. */
export type BucketDefinition = {
  readonly field: FieldSlug;
  readonly name: string;
  readonly note: string;
  readonly rank: number;
  readonly slug: BucketSlug;
} & (
  | { readonly kind: "power-of-ten" }
  | { readonly kind: "step"; readonly width: number }
);

/** Every bucket set's slug. */
export type BucketSlug =
  | "abundancy-by-0-1"
  | "abundancy-by-0-5"
  | "abundancy-by-1"
  | "aliquot-length-by-10"
  | "aliquot-sum-by-magnitude"
  | "bi-unitary-divisor-sum-by-magnitude"
  | "divisor-count-by-10"
  | "divisor-sum-by-magnitude"
  | "infinitary-divisor-sum-by-magnitude"
  | "quasi-aliquot-length-by-10"
  | "quasi-aliquot-sum-by-magnitude"
  | "unitary-aliquot-sum-by-magnitude"
  | "unitary-divisor-count-by-10"
  | "unitary-divisor-sum-by-magnitude";

/** A branch no number carries, or a tag one can. */
export type CatalogTagSlug = BranchTagSlug | TagSlug;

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

/** A heading that organizes attributes. */
export interface RootDefinition {
  readonly name: string;
  readonly note: string;
  readonly order: number;
  readonly slug: RootSlug;
}

/** Every root's slug. */
export type RootSlug =
  | "abundancies"
  | "aliquot"
  | "divisors"
  | "number"
  | "perfection"
  | "quasi-aliquot";

/** A tag, its DAG place, menu flags and OEIS IDs. */
export interface TagDefinition {
  /** Whether menus show it but let nothing pick it. */
  readonly isDisabled: boolean;
  readonly isFilterable: boolean;
  /** Whether it groups by its children. */
  readonly isGroupable: boolean;
  /** Whether it is a column of its children. */
  readonly isSelectable: boolean;
  /** Whether its children have a natural order. */
  readonly isSortable: boolean;
  readonly name: string;
  readonly note: string;
  readonly oeis: readonly string[];
  /** The tags it sits under. */
  readonly parents: readonly CatalogTagSlug[];
  readonly rank: number;
  readonly slug: CatalogTagSlug;
}

/** A tag's menu flags. */
export type TagFlags = Pick<
  TagDefinition,
  "isDisabled" | "isFilterable" | "isGroupable" | "isSelectable" | "isSortable"
>;
