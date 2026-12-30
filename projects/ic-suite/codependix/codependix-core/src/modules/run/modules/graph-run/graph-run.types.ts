// 🏷️ Types

import type {
  FileImportsWorkspaceGraph,
  GraphRunOutcome,
  NestjsModuleGraph,
  NestjsModulesWorkspaceGraph,
  ProjectRunResult,
  PythonImportGraph,
  TypescriptImportGraph,
  WorkspaceGraph,
} from "@codependix/interface";
import type {
  CombinedGraphEntry,
  CombinedGraphExports,
} from "@codependix/output";

/** Written JSON shape of the file-import workspace export, same as `FileImportsWorkspaceGraph`. */
export type FileImportsWorkspaceGraphExport = FileImportsWorkspaceGraph;

/** One graph type's pass outcome; `workspaceEntry` is undefined if not built. */
export interface GraphTypePassOutcome extends GraphRunOutcome {
  workspaceEntry: CombinedGraphEntry | undefined;
}

/** What `GraphRunService.exportGraphs` resolves: delivery outcome and combined-output data. */
export interface MeasureRunResult {
  combinedGraphs: CombinedGraphExports;
  outcome: GraphRunOutcome;
}

/** One project's NestJS module graph export, kept apart from `NestjsModuleGraph`. */
export type NestjsModuleGraphExport = NestjsModuleGraph;

/** Whole-workspace NestJS module export, kept as its own named type. */
export type NestjsModulesWorkspaceGraphExport = NestjsModulesWorkspaceGraph;

/** Whole-workspace Nx project export, kept apart from `WorkspaceGraph`. */
export type NxWorkspaceGraphExport = WorkspaceGraph;

/** One project's Python file-level import export, kept apart from `PythonImportGraph`. */
export type PythonImportGraphExport = PythonImportGraph;

/** One project's TypeScript file import export, kept apart from `TypescriptImportGraph`. */
export type TypescriptImportGraphExport = TypescriptImportGraph;

/** One whole-workspace graph pass's outcome. */
export interface WorkspaceGraphRunOutcome {
  /**
   * The graph's own data for combined output. Populated whenever the workspace
   * target is not `"none"`, even if no destination was written.
   */
  entry: CombinedGraphEntry | undefined;
  /** The delivery outcome, or `undefined` when nothing was configured to deliver. */
  result: ProjectRunResult | undefined;
}
