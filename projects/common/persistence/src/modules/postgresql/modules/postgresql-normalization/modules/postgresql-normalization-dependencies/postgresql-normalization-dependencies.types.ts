import type { PostgresQuery } from "../../../../../postgresql-utilities/postgresql-utilities.types";
import type {
  PostgresNormalizationCandidate,
  PostgresNormalizationLimits,
  PostgresNormalizationTested,
} from "../../postgresql-normalization.types";
import type { PostgresNormalizationSource } from "../postgresql-normalization-query/postgresql-normalization-query.types";
import type { POSTGRES_NORMALIZATION_SPREAD_SCHEMA } from "./postgresql-normalization-dependencies.constants";
import type { z } from "zod";

// 🏷️ Types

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

/** Two lists around a determinant. */
export type PostgresNormalizationLists = Extract<
  PostgresNormalizationCandidate,
  { readonly kind: "independent-lists" }
>;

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

  /** Chance that two rows of one group agree, pdep(X→Y). */
  readonly purity: number;

  readonly rows: number;

  /** Chance that any two rows agree, pdep(Y). */
  readonly spread: number;
}

/** How the values of one dependent are spread. */
export type PostgresNormalizationSpread = z.infer<
  typeof POSTGRES_NORMALIZATION_SPREAD_SCHEMA
>[0];

/** One table under test. */
export interface PostgresNormalizationTableRun {
  readonly limits: PostgresNormalizationLimits;
  readonly query: PostgresQuery;
  readonly source: PostgresNormalizationSource;
  readonly table: string;

  /** Filled as the tests run, so a timeout keeps what was found. */
  readonly tested: PostgresNormalizationTested;
}

/** A candidate that stays inside one table. */
export type PostgresNormalizationWithinCandidate =
  | PostgresNormalizationDependency["candidate"]
  | PostgresNormalizationLists;
