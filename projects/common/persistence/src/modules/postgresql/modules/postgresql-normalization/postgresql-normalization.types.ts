// 🏷️ Types

/** A place where a schema may repeat a fact, by kind. */
export type PostgresNormalizationCandidate =
  | {
      /** For a closure table, the first column of its key. */
      readonly column: string;

      readonly kind: "derived-column";

      /** Whether Postgres or TypeORM keeps the copy in step. */
      readonly maintained: boolean;

      readonly table: string;
    }
  | {
      /** Smaller tables that, joined, would give back every row and no other. */
      readonly components: string[][];

      readonly kind: "join-dependency";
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
      readonly dependents: string[];
      readonly determinant: string[];
      readonly kind: "dependency";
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

  /** The type as `format_type` spells it. */
  readonly type: string;
}

/** What the rows say of a candidate. */
export interface PostgresNormalizationFinding {
  /** A dependency is narrowed to one dependent column. */
  readonly candidate: PostgresNormalizationCandidate;

  /** The determining columns that hold free text, which seems to decide everything. Absent when none does. */
  readonly freeText?: string[];

  readonly grade: PostgresNormalizationGrade;

  /** Cells that repeat another one, absent when only suspected. */
  readonly redundantCells?: number;

  /** Rows tested, those with an empty determinant left out. */
  readonly rows?: number;

  /** Rows its sample held, when not the whole table was read. */
  readonly sampledRows?: number;

  /** A dependency's μ+, or the share of rows agreeing across tables. */
  readonly score?: number;
}

/** A foreign key, its columns paired by position. */
export interface PostgresNormalizationForeignKey {
  readonly columns: string[];
  readonly referencedColumns: string[];

  /** Schema-qualified. */
  readonly referencedTable: string;
}

/** The highest normal form whose rules the findings do not break. */
export type PostgresNormalizationForm =
  | "Boyce-Codd Normal Form"
  | "Fifth Normal Form"
  | "First Normal Form"
  | "Fourth Normal Form"
  | "Second Normal Form"
  | "Third Normal Form";

/** How sure a finding is. */
export type PostgresNormalizationGrade =
  | "declared"
  | "near"
  | "observed"
  | "sampled"
  | "suspected";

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

/** What a run reports and tests of what it read. */
export interface PostgresNormalizationScope {
  readonly candidates: PostgresNormalizationCandidate[];
  readonly catalog: PostgresNormalizationCatalog;

  /** What the tables are too wide to test. */
  readonly skipped: PostgresNormalizationSkip[];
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

  /** 0 until the rows are counted. */
  readonly estimatedRows: number;

  readonly foreignKeys: PostgresNormalizationForeignKey[];

  /** Schema-qualified and unquoted. */
  readonly name: string;

  readonly primaryKey?: string[];

  /** Every key that tells rows apart, the primary key included. */
  readonly uniqueKeys: string[][];
}

/** What the rows show of the candidates. */
export interface PostgresNormalizationTested {
  /** The tables read, with their rows counted. */
  readonly counted: PostgresNormalizationCatalog;

  readonly findings: PostgresNormalizationFinding[];

  /** By table, the kinds of candidates of which the rows contradict one. */
  readonly refuted: ReadonlyMap<
    string,
    ReadonlySet<PostgresNormalizationCandidate["kind"]>
  >;

  readonly skipped: PostgresNormalizationSkip[];
}

/** Why a table has no normal form. */
export type PostgresNormalizationUnjudged =
  | "no rows"
  | "not tested"
  | "no unique key"
  | "schema only"
  | "undecided";
