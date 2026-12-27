// 🏷️ Types

import type {
  BoundaryVerdict,
  CodependixBoundaryLevel,
} from "@codependix/interface";

/** A graph that failed to build, charged to its projects. */
export interface BoundaryCheckFailure {
  /** The raised error's message. */
  readonly error: string;
  readonly level: CodependixBoundaryLevel;
  /**
   * The project owning the first stack frame in a non-charged dependency.
   * Absent when no frame resolves: a guess would blame the wrong project.
   */
  readonly ownerProject?: string | undefined;
  /** The projects this failure is charged to, sorted. */
  readonly projects: readonly string[];
}

/** What one boundary pass found, and the levels it looked at. */
export interface BoundaryCheckOutcome extends BoundaryFindings {
  /** The levels with rules at which some project was judged. */
  readonly judgedLevels: readonly CodependixBoundaryLevel[];
  /** The projects judged at each level with rules, those with nothing left out. */
  readonly judgedProjects: readonly JudgedProjects[];
  /** The levels with rules at which no project was. */
  readonly unjudgedLevels: readonly CodependixBoundaryLevel[];
}

/** Every broken rule and failed graph, each with its verdict. */
export interface BoundaryFindings {
  readonly failures: JudgedBoundaryFinding<BoundaryCheckFailure>[];
  readonly violations: JudgedBoundaryFinding<BoundaryViolation>[];
}

/** Arguments accepted when building a run's `BoundaryReport`. */
export interface BoundaryReportArguments {
  readonly judgedProjects: readonly string[];
  readonly outcome: BoundaryCheckOutcome;
}

/** One edge, or one cycle, breaking one declared rule. */
export interface BoundaryViolation {
  /**
   * The whole cycle, closing node repeated, for an `acyclic` rule.
   * Absent for an access rule, which has no path.
   */
  readonly cycle: readonly string[] | undefined;
  readonly level: CodependixBoundaryLevel;
  /** The sentence reported, whether the rule's own or the generated one. */
  readonly message: string;
  /**
   * Projects this violation is charged to, sorted: an access rule's source,
   * or every project owning a cycle node. Decides whether the run fails.
   */
  readonly projects: readonly string[];
  /** The `name` of the rule that reported it. */
  readonly rule: string;
  readonly scope: string;
  readonly source: string;
  readonly target: string;
}

/** A violation or failure, with the verdict the run reached on it. */
export type JudgedBoundaryFinding<Finding> = Finding & {
  readonly verdict: BoundaryVerdict;
};

/** The selected projects that held something to judge at one level. */
export interface JudgedProjects {
  readonly level: CodependixBoundaryLevel;
  readonly projects: readonly string[];
}
