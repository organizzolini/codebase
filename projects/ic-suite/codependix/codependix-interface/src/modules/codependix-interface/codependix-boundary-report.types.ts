// 🏷️ Types

/** Boundary findings as `--format json` prints them. */
export interface BoundaryReport {
  /** Every container that could not boot, charged and judged. */
  readonly failures: BoundaryReportFailure[];
  /** The projects the run judged, sorted — what a finding must be charged to to fail. */
  readonly judgedProjects: string[];
  /** Levels with rules at which no judged project has a graph, when any. */
  readonly unjudgedLevels?: readonly CodependixBoundaryLevel[];
  /** Every edge or cycle that broke a declared rule, charged and judged. */
  readonly violations: BoundaryReportViolation[];
}

/** One container failure in a `BoundaryReport`. */
export interface BoundaryReportFailure {
  readonly error: string;
  readonly level: CodependixBoundaryLevel;
  /** Present only when the failing code belongs to another project. */
  readonly ownerProject?: string;
  readonly projects: readonly string[];
  readonly verdict: BoundaryVerdict;
}

/** One rule violation in a `BoundaryReport`. */
export interface BoundaryReportViolation {
  /** The whole cycle for an `acyclic` rule, and `null` for an access rule. */
  readonly cycle: null | readonly string[];
  readonly level: CodependixBoundaryLevel;
  readonly message: string;
  readonly projects: readonly string[];
  readonly rule: string;
  readonly source: string;
  readonly target: string;
  readonly verdict: BoundaryVerdict;
}

/** `"fail"` when a charged project is judged, else `"note"`. */
export type BoundaryVerdict = "fail" | "note";

/** Level a graph is built at; finer than `CodependixGraphType`. */
export type CodependixBoundaryLevel =
  | "nestjsModules"
  | "nxProjects"
  | "python"
  | "typescript";
