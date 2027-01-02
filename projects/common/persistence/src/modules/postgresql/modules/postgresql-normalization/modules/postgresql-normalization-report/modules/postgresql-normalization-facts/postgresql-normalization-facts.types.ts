import type {
  PostgresNormalizationCandidate,
  PostgresNormalizationFinding,
} from "../../../../postgresql-normalization.types";
import type { PostgresNormalizationNeed } from "../../../postgresql-normalization-candidates/modules/postgresql-normalization-references/postgresql-normalization-references.types";

// 🏷️ Types

/** Columns that one table repeats, and all that they follow from. */
export interface PostgresNormalizationFact {
  /** The one that repeats most first. */
  readonly columns: PostgresNormalizationFactColumn[];

  /** Cells that all its columns repeat, by which their lines are sorted. */
  readonly size: number;

  /** The one that repeats most first. */
  readonly sources: PostgresNormalizationFactSource[];
}

/** One repeated column. */
export interface PostgresNormalizationFactColumn {
  readonly name: string;

  /** Cells repeating another one, by the source that repeats most. None when only near links give it. */
  readonly redundantCells?: number;
}

/** A finding whose determinant gives each column of a fact. */
export interface PostgresNormalizationFactSource {
  readonly determinant: readonly string[];
  readonly finding: PostgresNormalizationFinding;

  /** Whether its count is told. That of a near link includes the rows that differ. */
  readonly isCounted: boolean;

  /** Whether the column gives the determinant too. */
  readonly isMutual: boolean;

  /** Cells of one column repeating another one. */
  readonly redundantCells?: number;

  /** The columns of other tables to follow, none inside one table. */
  readonly route: readonly PostgresNormalizationNeed[];
}

/** A finding that says what a column follows from. */
export type PostgresNormalizationFollowing = PostgresNormalizationFinding & {
  readonly candidate: Extract<
    PostgresNormalizationCandidate,
    { kind: "copied-parent-column" | "dependency" | "shortcut-foreign-key" }
  >;
};

/** Findings with those that state one fact joined. */
export interface PostgresNormalizationMerged {
  readonly facts: PostgresNormalizationFact[];

  readonly others: PostgresNormalizationOther[];
}

/** A finding that says something else of its columns. */
export type PostgresNormalizationOther = PostgresNormalizationFinding & {
  readonly candidate: Exclude<
    PostgresNormalizationCandidate,
    PostgresNormalizationFollowing["candidate"]
  >;
};
