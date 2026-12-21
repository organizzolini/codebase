// 🏷️ Types

import type {
  DeepStackFinding,
  ProjectReport,
  ReactResult,
  WideCallableFinding,
} from "@callidescope/interface";

/** Arguments for picking the findings a named set of projects owns. */
export interface FindOwnedFindingsArguments {
  readonly limits: ProjectLimitsLookup;
  /** The projects entitled to fail on what they own. */
  readonly projectNames: readonly string[];
  readonly reactResults?: readonly ReactResult[];
  readonly reports: readonly ProjectReport[];
}

/** The findings one set of projects owns, each judged by that project. */
export interface OwnedFindings {
  readonly deepStacks: readonly DeepStackFinding[];
  readonly reactResults?: readonly ReactResult[];
  readonly wideCallables: readonly WideCallableFinding[];
}

/** The depth and breadth limits one project is judged against, as renderers read them. */
export interface ProjectLimits {
  /** Absent when the project declared no breadth limit, which most do not. */
  readonly maximumCallableBreadth: number | undefined;
  readonly maximumCallableDepth: number;
}

/** Limits judging each traced project and the workspace file. */
export interface ProjectLimitsLookup {
  /** Keyed by workspace-relative project root. */
  readonly byProject: ReadonlyMap<string, ProjectLimits>;
  readonly workspace: ProjectLimits;
}
