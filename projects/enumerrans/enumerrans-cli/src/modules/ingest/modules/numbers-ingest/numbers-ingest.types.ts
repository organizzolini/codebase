import type { NumberEntity } from "@codebase/enumerrans-db";

// 🏷️ Types

/** One `divisor_edges` or `aliquot_edges` row, as the database stores it. */
export interface EdgeRow {
  readonly kind?: string;
  readonly source: string;
  readonly target: string;
}

/** A number's row, and the tags it carries. */
export interface IngestedNumber {
  readonly row: NumberEntity;
  readonly tags: ReadonlySet<string>;
}

/** Every number, its edges, computed before the transaction opens. */
export interface NumberRows {
  readonly aliquotEdges: readonly EdgeRow[];
  readonly divisorEdges: readonly EdgeRow[];
  readonly numbers: readonly IngestedNumber[];
}

/** One `number_tags` row, as the database stores it. */
export interface NumberTagRow {
  readonly tagId: string;
  readonly value: string;
}
