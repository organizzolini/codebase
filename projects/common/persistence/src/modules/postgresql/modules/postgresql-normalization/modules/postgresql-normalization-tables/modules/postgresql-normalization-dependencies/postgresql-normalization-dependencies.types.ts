import type { PostgresNormalizationCandidate } from "../../../../postgresql-normalization.types";
import type { PostgresNormalizationTableTest } from "../../postgresql-normalization-tables.types";
import type { POSTGRES_NORMALIZATION_SPREAD_SCHEMA } from "./postgresql-normalization-dependencies.constants";
import type { z } from "zod";

// 🏷️ Types

/** A determinant of a large table, grouped without its dependents. */
export interface PostgresNormalizationCounted {
  readonly determinant: readonly string[];

  /** Distinct values of the determinant. */
  readonly groups: number;

  /** Rows whose determinant is filled. */
  readonly rows: number;
}

/** A dependency of one dependent column. */
export interface PostgresNormalizationDependency {
  readonly candidate: Extract<
    PostgresNormalizationCandidate,
    { readonly kind: "dependency" }
  >;
  readonly dependent: string;
}

/** The dependencies on one determinant, tested together. */
export interface PostgresNormalizationDeterminant {
  readonly dependencies: PostgresNormalizationDependency[];
  readonly determinant: readonly string[];
}

/** A dependency that holds, or nearly, whose larger determinants add nothing. */
export interface PostgresNormalizationKnown {
  readonly dependent: string;
  readonly determinant: readonly string[];
  readonly exact: boolean;
}

/** What grouping by a determinant shows of one dependent. */
export interface PostgresNormalizationMeasure extends PostgresNormalizationDependency {
  /** Values beyond the first of each group, summed. */
  readonly excess: number;

  /** Distinct values of the determinant. */
  readonly groups: number;

  /** Filled cells whose group already holds their value. */
  readonly repeats: number;

  /** Rows whose determinant is filled. */
  readonly rows: number;
}

/** What a score is worked out from. */
export interface PostgresNormalizationScore {
  readonly groups: number;

  /** Chance that two rows of one group agree. */
  readonly purity: number;

  readonly rows: number;

  /** Chance that any two rows agree. */
  readonly spread: number;
}

/** How the values of one dependent are spread. */
export type PostgresNormalizationSpread = z.infer<
  typeof POSTGRES_NORMALIZATION_SPREAD_SCHEMA
>[0];

/** One table under test, and what was read of it so far. */
export interface PostgresNormalizationTableRun extends PostgresNormalizationTableTest {
  /** Empty cells of a large table's columns, counted when first needed. */
  readonly empties: Map<string, number>;

  /** Whether a determining column holds free text, read when first needed. */
  readonly freeText: Map<string, boolean>;

  /** What smaller determinants showed, which larger ones imply. */
  readonly known: PostgresNormalizationKnown[];

  /** Columns whose tests the table's time did not suffice for. */
  readonly late: string[];

  /** Determinants of a large table that repeat too little. */
  readonly sparse: PostgresNormalizationCounted[];

  /** Determining columns that a sample repeats too little to judge. */
  readonly unrepeated: Set<string>;
}
