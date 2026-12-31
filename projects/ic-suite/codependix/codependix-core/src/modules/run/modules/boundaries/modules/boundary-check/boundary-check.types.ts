// 🏷️ Types

import type {
  NxProject,
  NxProjectGraph,
} from "../../../../../neighborhood/neighborhood.types";
import type { BuiltGraphs } from "../../../measurement/measurement.types";
import type { BoundaryGraph } from "../../boundaries.types";
import type { ResolvedCodependixConfiguration } from "@codependix/input";
import type {
  CodependixBoundaryLevel,
  CodependixBoundaryRule,
  CodependixGraphType,
} from "@codependix/interface";
import type {
  BoundaryCheckFailure,
  BoundaryViolation,
} from "@codependix/output";

/** What a boundary check reads; narrower than `GraphRunContext`. */
export interface BoundaryCheckContext {
  /**
   * The projects every level's graph is built over: `selectedProjects` and
   * everything they depend on, or `selectedProjects` alone under
   * `--no-dependencies` — see `RunContextService.resolveBuildProjects`.
   */
  readonly buildProjects: NxProject[];
  /** The project graphs this run has built so far. */
  readonly builtGraphs: BuiltGraphs;
  readonly configuration: ResolvedCodependixConfiguration;
  /**
   * The graph types this run judges, resolved by
   * `RunContextService.resolveEnabledGraphTypes` from the `--no-*` flags.
   * Disabled levels are skipped before any graph is built.
   */
  readonly enabledGraphTypes: ReadonlySet<CodependixGraphType>;
  readonly graph: NxProjectGraph;
  /** Every project the graph knows, the workspace root's included. */
  readonly projects: NxProject[];
  /**
   * Narrowed projects: a finding fails only when charged to one of these.
   * Equals `projects` unless `--projects` or `--tags` was given.
   */
  readonly selectedProjects: NxProject[];
  readonly workingDirectory: string;
}

/** What every level found, charged but not yet judged. */
export interface BoundaryLevelOutcome {
  /** The selected projects that the level would read, had `exclude` not named them. */
  readonly excludedProjects: readonly string[];
  readonly failures: BoundaryCheckFailure[];
  /** The selected projects whose own graph holds anything. */
  readonly judgedProjects: readonly string[];
  readonly level: CodependixBoundaryLevel;
  readonly violations: BoundaryViolation[];
}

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

/** The levels whose graphs are file imports, one for each language. */
export type FileImportsLevel = Exclude<
  CodependixBoundaryLevel,
  CodependixGraphType
>;

/** Arguments accepted when judging one graph level against its rules. */
export interface LevelCheckArguments {
  readonly context: BoundaryCheckContext;
  readonly level: CodependixBoundaryLevel;
  readonly rules: readonly CodependixBoundaryRule[];
}

/** Arguments accepted when saying why a level had nothing to judge. */
export interface MissingProjectArguments {
  /** The projects of the workspace that `exclude` keeps from the level. */
  readonly excludedProjects: readonly string[];
  readonly level: Exclude<CodependixBoundaryLevel, "nxProjects">;
  readonly projectTsconfigPath: string;
}

/** Arguments accepted when judging the graph of each project that has one. */
export interface ProjectLevelArguments<Project extends { name: string }> {
  readonly buildGraph: (
    project: Project,
  ) => BoundaryGraph | Promise<BoundaryGraph>;
  readonly level: Exclude<CodependixBoundaryLevel, "nxProjects">;
  readonly levelArguments: LevelCheckArguments;
  readonly listProjects: (
    context: BoundaryCheckContext,
    projects: NxProject[],
  ) => readonly Project[];
}
