// 🏷️ Types

import type { NestjsExploredModule } from "../../../nestjs-project/nestjs-project.types";
import type {
  NestjsModuleGraph,
  PythonImportGraph,
  TypescriptImportGraph,
} from "@codependix/interface";

/** The graphs a run has built, by project name. */
export interface BuiltGraphs {
  readonly nestjs: Map<string, BuiltModuleGraph>;
  readonly python: Map<string, PythonImportGraph>;
  readonly typescript: Map<string, TypescriptImportGraph>;
}

/** One project's module graph, and the container tree it was reduced from. */
export interface BuiltModuleGraph {
  readonly graph: NestjsModuleGraph;
  readonly tree: NestjsExploredModule[];
}
