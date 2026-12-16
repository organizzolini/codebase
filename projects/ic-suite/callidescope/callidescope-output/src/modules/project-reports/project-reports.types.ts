// 🏷️ Types

import type {
  DeepStackFinding,
  ProjectLimitsLookup,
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
