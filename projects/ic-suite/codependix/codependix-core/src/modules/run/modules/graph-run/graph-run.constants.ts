import type { GraphTypePassOutcome } from "./graph-run.types";
import type { GraphRunOutcome, ProjectRunFailure } from "@codependix/interface";

// 🔐 Private Constants

// 🔑 Public Constants

/** A pass's outcome when a toggle disabled it; frozen and shared. */
export const EMPTY_GRAPH_RUN_OUTCOME: GraphRunOutcome = Object.freeze({
  failures: [],
  results: [],
});

/** A disabled pass's outcome: `EMPTY_GRAPH_RUN_OUTCOME` plus `workspaceEntry`. */
export const EMPTY_GRAPH_TYPE_PASS_OUTCOME: GraphTypePassOutcome =
  Object.freeze({
    failures: [],
    results: [],
    workspaceEntry: undefined,
  });

/** Graph type `codependix-file-imports` builds, for either language. */
export const FILE_IMPORTS_GRAPH_TYPE = "fileImports";

/** Graph type `codependix-nestjs-modules` builds. */
export const NESTJS_MODULES_GRAPH_TYPE = "nestjsModules";

/** Graph type `codependix-nx-projects` builds. */
export const NX_PROJECTS_GRAPH_TYPE = "nxProjects";

/** Name for the Workspace Graph's result; not a real project. */
export const WORKSPACE_GRAPH_PROJECT_NAME = "workspace";

/** Turns a raised error into the failure of a project, or of the workspace. */
export const describeProjectFailure = (
  projectName: string,
  error: unknown,
): ProjectRunFailure => ({
  error: error instanceof Error ? error.message : String(error),
  projectName,
});
