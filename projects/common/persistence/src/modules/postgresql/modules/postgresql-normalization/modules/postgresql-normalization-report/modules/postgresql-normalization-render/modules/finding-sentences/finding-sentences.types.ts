import type {
  PostgresNormalizationCandidate,
  PostgresNormalizationFinding,
} from "../../../../../../postgresql-normalization.types";

// 🏷️ Types

/** What one determinant determines. */
export interface PostgresNormalizationDependencies {
  /** One per dependent column. */
  readonly dependents: PostgresNormalizationDependent[];

  readonly determinant: readonly string[];
  readonly grade: PostgresNormalizationFinding["grade"];
}

/** One column that follows from a determinant. */
export type PostgresNormalizationDependent = Pick<
  PostgresNormalizationFinding,
  "redundantCells" | "score"
> & { readonly name: string };

/** A candidate that compares a table with the ones it links to. */
export type PostgresNormalizationLinked = Extract<
  PostgresNormalizationCandidate,
  {
    kind: "copied-parent-column" | "shortcut-foreign-key" | "stored-total";
  }
>;

/** A candidate of two lists that pair in full. */
export type PostgresNormalizationLists = Extract<
  PostgresNormalizationCandidate,
  { kind: "independent-lists" }
>;

/** Any candidate but a dependency, described on its own. */
export type PostgresNormalizationOther = Exclude<
  PostgresNormalizationCandidate,
  { kind: "dependency" }
>;
