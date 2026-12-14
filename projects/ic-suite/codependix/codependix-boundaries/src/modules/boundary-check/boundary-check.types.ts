// 🏷️ Types

import type {
  CodependixBoundaryRule,
  CodependixGraphType,
  ResolvedCodependixConfiguration,
} from "@codependix/configuration";
import type { NxProject, NxProjectGraph } from "@codependix/nx-projects";

/** What a boundary check reads; narrower than `GraphRunContext`. */
export interface BoundaryCheckContext {
  /**
   * The projects every level's graph is built over: `selectedProjects` and
   * everything they depend on, or `selectedProjects` alone under
   * `--no-dependencies` — see `RunContextService.resolveBuildProjects`.
   */
  readonly buildProjects: NxProject[];
  readonly configuration: ResolvedCodependixConfiguration;
  /**
   * The graph types this run judges, resolved by
   * `RunContextService.resolveEnabledGraphTypes` from the `--no-*` flags.
   * Disabled levels are skipped before any graph is built.
   */
  readonly enabledGraphTypes: ReadonlySet<CodependixGraphType>;
  readonly graph: NxProjectGraph;
  /** Every project the graph knows, apart from the workspace root. */
  readonly projects: NxProject[];
  /**
   * Narrowed projects: a finding fails only when charged to one of these.
   * Equals `projects` unless `--projects` or `--tags` was given.
   */
  readonly selectedProjects: NxProject[];
  readonly workingDirectory: string;
}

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

/** What one boundary pass found, with each finding judged. */
export interface BoundaryCheckOutcome {
  readonly failures: JudgedBoundaryFinding<BoundaryCheckFailure>[];
  readonly violations: JudgedBoundaryFinding<BoundaryViolation>[];
}

/** One dependency edge; `implicit` marks Nx `implicitDependencies`. */
export interface BoundaryEdge {
  readonly implicit?: boolean | undefined;
  readonly source: string;
  readonly target: string;
}

/** A built graph, reduced to what rule evaluation needs. */
export interface BoundaryGraph {
  readonly edges: readonly BoundaryEdge[];
  /** Which of codependix's four levels this graph was built at. */
  readonly level: CodependixBoundaryLevel;
  readonly nodes: readonly BoundaryNode[];
  /**
   * What the graph covers: an Nx project name, or the workspace.
   * Reported beside each violation, since file paths alone omit the project.
   */
  readonly scope: string;
}

/** What every level found, charged but not yet judged. */
export interface BoundaryLevelOutcome {
  readonly failures: BoundaryCheckFailure[];
  readonly violations: BoundaryViolation[];
}

/** One graph node; levels carry different optional fields. */
export interface BoundaryNode {
  readonly id: string;
  readonly path?: string | undefined;
  readonly project?: string | undefined;
  readonly tags?: readonly string[] | undefined;
}

/** Boundary findings as `--format json` prints them. */
export interface BoundaryReport {
  /** Every container that could not boot, charged and judged. */
  readonly failures: BoundaryReportFailure[];
  /** The projects the run judged, sorted — what a finding must be charged to to fail. */
  readonly judgedProjects: string[];
  /** Every edge or cycle that broke a declared rule, charged and judged. */
  readonly violations: BoundaryReportViolation[];
}

/** Arguments accepted when building a run's `BoundaryReport`. */
export interface BoundaryReportArguments {
  readonly judgedProjects: readonly string[];
  readonly outcome: BoundaryCheckOutcome;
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

/** Level a graph is built at; finer than `CodependixGraphType`. */
export type CodependixBoundaryLevel =
  | "nestjsModules"
  | "nxProjects"
  | "python"
  | "typescript";

/** Arguments accepted when collecting one graph's failure. */
export interface CollectFailureArguments {
  readonly error: unknown;
  /**
   * The whole Nx project graph, not just the build set, so an owner is
   * found even in a dependency `--no-dependencies` left out.
   */
  readonly graph: NxProjectGraph;
  readonly level: CodependixBoundaryLevel;
  /** The projects the failing graph was being built for. */
  readonly projects: readonly string[];
  /** Every project the workspace knows, for resolving the failure's owner. */
  readonly workspaceProjects: readonly NxProject[];
}

/** A violation or failure, with the verdict the run reached on it. */
export type JudgedBoundaryFinding<Finding> = Finding & {
  readonly verdict: BoundaryVerdict;
};

/** Arguments accepted when judging one graph level against its rules. */
export interface LevelCheckArguments {
  readonly context: BoundaryCheckContext;
  readonly level: CodependixBoundaryLevel;
  readonly rules: readonly CodependixBoundaryRule[];
}
