import type { METRICS } from "@codebase/enumerrans-core";

// 🏷️ Types

/** The catalog ids the filters need, by slug. */
export interface CatalogIds {
  readonly groups: ReadonlyMap<string, string>;
  readonly tags: ReadonlyMap<string, string>;
}

/** One node of a metric's expression tree, named by its path. */
export interface ExpressionNode {
  readonly kind: "measure" | "operator";
  /** The measure slug a measure node reads, or null for an operator. */
  readonly measure: null | string;
  readonly operator: null | string;
  /** The path of the node it is an operand of, or null for the root. */
  readonly parentPath: null | string;
  /** The metric's slug, then each operand's position down to the node. */
  readonly path: string;
  readonly position: number;
}

/** A metric as enumerrans-core defines it. */
export type MetricSpec = (typeof METRICS)[number];
