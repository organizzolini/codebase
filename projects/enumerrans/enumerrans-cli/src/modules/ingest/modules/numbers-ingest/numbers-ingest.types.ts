import type { RangeContext, SequenceFates } from "@codebase/enumerrans-core";
import type { NumberEntity } from "@codebase/enumerrans-db";

// 🏷️ Types

/** A table written by chunks, from rows of one shape. */
export interface ChunkTable<Row = never> {
  /** Each column's name, type and row property. */
  readonly columns: readonly (readonly [string, string, keyof Row])[];
  /** The primary key's columns. */
  readonly key: readonly string[];
  readonly name: string;
  /** The column that holds the number a row belongs to. */
  readonly rangeColumn: string;
}

/** One `divisor_edges` or `aliquot_edges` row, as the database stores it. */
export interface EdgeRow {
  readonly kind?: string;
  readonly source: string;
  readonly target: string;
}

/** A number's row, and the tags it carries. */
export interface IngestedNumber {
  readonly row: NumberRow;
  readonly tags: ReadonlySet<string>;
}

/** One `numbers` row. */
export type NumberRow = Required<NumberEntity>;

/** A chunk of numbers and their edges. */
export interface NumberRows {
  readonly aliquotEdges: readonly EdgeRow[];
  readonly divisorEdges: readonly EdgeRow[];
  readonly numbers: readonly IngestedNumber[];
}

/** What every chunk is computed from, built before the transaction opens. */
export interface NumberSource {
  readonly fates: SequenceFates;
  readonly maximum: number;
  readonly range: RangeContext;
}

/** One `number_tags` row, as the database stores it. */
export interface NumberTagRow {
  readonly tagId: string;
  readonly value: string;
}

/** One SQL statement and its parameters. */
export interface Statement {
  readonly parameters: readonly unknown[];
  readonly sql: string;
}
