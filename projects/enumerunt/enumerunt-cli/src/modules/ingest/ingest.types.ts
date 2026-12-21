import type { GROUPS, METRICS } from "@codebase/enumerunt-core";
import type { NumberEntity } from "@codebase/enumerunt-db";

// 🏷️ Types

/** The catalog ids the filters need, by slug. */
export interface CatalogIds {
  readonly groups: ReadonlyMap<string, string>;
  readonly tags: ReadonlyMap<string, string>;
}

/** One `divisor_edges` or `aliquot_edges` row, as the database stores it. */
export interface EdgeRow {
  readonly kind?: string;
  readonly source: string;
  readonly target: string;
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

/** One row of `filters`, before its bitmap is built in the database. */
export interface FilterRow {
  readonly end: null | number;
  readonly groupId: string;
  /** Whether it heads its group's level, rather than only selecting. */
  readonly isHeading: boolean;
  readonly members: readonly number[];
  readonly slug: string;
  readonly start: null | number;
  readonly tagId: null | string;
  readonly value: null | number;
}

/** A group as enumerunt-core defines it. */
export type GroupSpec = (typeof GROUPS)[number];

/** A number's row, and the tags it carries. */
export interface IngestedNumber {
  readonly row: NumberEntity;
  readonly tags: ReadonlySet<string>;
}

/** A metric as enumerunt-core defines it. */
export type MetricSpec = (typeof METRICS)[number];

/** Every number, its edges, computed before the transaction opens. */
export interface NumberRows {
  readonly aliquotEdges: readonly EdgeRow[];
  readonly divisorEdges: readonly EdgeRow[];
  readonly numbers: readonly IngestedNumber[];
}
