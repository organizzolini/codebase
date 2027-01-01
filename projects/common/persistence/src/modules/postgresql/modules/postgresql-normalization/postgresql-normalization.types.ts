// 🏷️ Types

/** A place where a schema may repeat a fact, by kind. */
export type PostgresNormalizationCandidate =
  | {
      /** `2NF` when part of a key determines columns of no key. */
      readonly breaks: "2NF" | "3NF/BCNF";

      readonly dependents: string[];
      readonly determinant: string[];
      readonly kind: "dependency";
      readonly table: string;
    }
  | {
      /** For a closure table, the first column of its key. */
      readonly column: string;

      readonly kind: "derived-column";

      /** Whether Postgres or TypeORM keeps the copy in step. */
      readonly maintained: boolean;

      readonly table: string;
    }
  | {
      /** The child's key to the table holding the total. */
      readonly childKey: PostgresNormalizationForeignKey;

      readonly childTable: string;
      readonly column: string;
      readonly kind: "stored-total";
      readonly table: string;
    }
  | {
      /** The columns of `shortcut`. */
      readonly columns: string[];

      readonly kind: "shortcut-foreign-key";

      /** The longer route to the table `shortcut` points to. */
      readonly path: PostgresNormalizationForeignKey[];

      readonly shortcut: PostgresNormalizationForeignKey;
      readonly table: string;
    }
  | {
      readonly column: string;
      readonly foreignKey: PostgresNormalizationForeignKey;
      readonly kind: "copied-parent-column";
      readonly table: string;
    }
  | {
      readonly columns: string[];
      readonly kind: "repeated-group";
      readonly table: string;
    }
  | {
      readonly determinant: string[];
      readonly kind: "independent-lists";

      /** Every column outside the determinant, split in two. */
      readonly lists: [string[], string[]];

      readonly table: string;
    };

/** What was read of a database's schemas. */
export interface PostgresNormalizationCatalog {
  readonly skipped: PostgresNormalizationSkip[];
  readonly tables: PostgresNormalizationTable[];
}

/** One column of a table. */
export interface PostgresNormalizationColumn {
  readonly comment?: string;

  /** Whether Postgres computes the value. */
  readonly generated: boolean;

  readonly name: string;

  readonly nullable: boolean;

  /** The type as `format_type` spells it. */
  readonly type: string;
}

/** What the rows say of a candidate. */
export interface PostgresNormalizationFinding {
  /** A dependency is narrowed to one dependent column. */
  readonly candidate: PostgresNormalizationCandidate;

  readonly grade: PostgresNormalizationGrade;

  /** Whether a copy may keep an earlier value on purpose. */
  readonly possibleSnapshot?: boolean;

  /** Absent when the opposite dependency already counts them. */
  readonly redundantCells?: number;

  /** Rows tested, those with an empty determinant left out. */
  readonly rows?: number;

  /** Rows its sample held, when not the whole table was read. */
  readonly sampledRows?: number;

  /** A dependency's μ+, or the share of rows agreeing across tables. */
  readonly score?: number;

  /** Rows per distinct value of the determinant. */
  readonly support?: number;
}

/** A foreign key, its columns paired by position. */
export interface PostgresNormalizationForeignKey {
  readonly columns: string[];
  readonly referencedColumns: string[];

  /** Schema-qualified. */
  readonly referencedTable: string;
}

/** The highest normal form whose rules the findings do not break. */
export type PostgresNormalizationForm = "1NF" | "2NF" | "3NF" | "4NF" | "BCNF";

/** How sure a finding is. */
export type PostgresNormalizationGrade =
  | "declared"
  | "near"
  | "observed"
  | "sampled"
  | "suspected";

/** What a run may read, and what it takes for a rule. */
export interface PostgresNormalizationLimits {
  /** Larger tables are read through a sample only. */
  readonly maximumRows: number;

  /** The least average rows per distinct determinant. */
  readonly minimumSupport: number;
}

/** What the findings say of a database. */
export interface PostgresNormalizationReport {
  readonly skipped: PostgresNormalizationSkip[];
  readonly tables: PostgresNormalizationReportTable[];
}

/** What the findings say of one table. */
export interface PostgresNormalizationReportTable {
  /** Rows times columns, absent without rows. */
  readonly cells?: number;

  readonly findings: PostgresNormalizationFinding[];

  /** Schema-qualified and unquoted. */
  readonly name: string;

  readonly normalForm?: PostgresNormalizationForm;

  /** Cells repeating another one, absent when no rows were tested. */
  readonly redundantCells?: number;

  /** Why `normalForm` is absent. */
  readonly unjudged?: PostgresNormalizationUnjudged;
}

/** Something left untested, and why. */
export interface PostgresNormalizationSkip {
  /** The columns concerned, when not the whole table. */
  readonly columns?: string[];

  readonly reason: string;

  /** Schema-qualified. */
  readonly table: string;
}

/** A table the login can read. */
export interface PostgresNormalizationTable {
  readonly columns: PostgresNormalizationColumn[];

  /** The planner's count, zero before the first analyze. */
  readonly estimatedRows: number;

  readonly foreignKeys: PostgresNormalizationForeignKey[];

  /** Schema-qualified and unquoted. */
  readonly name: string;

  readonly primaryKey?: string[];

  /** Every key that tells rows apart, the primary key included. */
  readonly uniqueKeys: string[][];
}

/** What testing candidates against the rows gives. */
export interface PostgresNormalizationTested {
  readonly findings: PostgresNormalizationFinding[];
  readonly skipped: PostgresNormalizationSkip[];
}

/** Why a table has no normal form. */
export type PostgresNormalizationUnjudged =
  | "no rows"
  | "not tested"
  | "no unique key"
  | "schema only";
