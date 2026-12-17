// 🏷️ Types

import type {
  OwnedFindings,
  ProjectLimitsLookup,
} from "../project-reports/project-reports.types";
import type {
  CallGraphResult,
  CallStack,
  ProjectReport,
  StackFrame,
} from "@callidescope/interface";

/** Anything holding a frame list, such as a `CallStack`. */
export interface FramedStack {
  readonly frames: readonly StackFrame[];
}

/** Arguments for rendering only the findings a gate weighs. */
export interface ReactResultsArguments extends OwnedFindings {
  readonly previewCount: number;
}

/** Arguments for rendering one project's section. */
export interface RenderProjectSectionArguments {
  readonly heading: string;
  /** The lookup the whole run resolved, so a project's block and the workspace's view of it cannot disagree on the limit. */
  readonly limits: ProjectLimitsLookup;
  readonly previewCount: number;
  readonly rendering: StackRendering;
  readonly report: ProjectReport;
}

/** Arguments for rendering a whole run. */
export interface RenderRunArguments {
  /** Prose placed under the heading, from the destination that asked for it. */
  readonly description: string | undefined;
  readonly heading: string;
  readonly limits: ProjectLimitsLookup;
  readonly previewCount: number;
  readonly rendering: StackRendering;
  readonly result: CallGraphResult;
}

/** Arguments for rendering a run's stacks, preview then disclosure. */
export interface RenderStacksArguments {
  readonly previewCount: number;
  /** Drawn as a diagram when `diagram`; printed as a tree otherwise. */
  readonly rendering?: StackRendering;
  readonly stacks: readonly CallStack[];
}

/** How a report draws stacks. Excludes `json`, which is no drawing. */
export type StackRendering = "diagram" | "tree";
