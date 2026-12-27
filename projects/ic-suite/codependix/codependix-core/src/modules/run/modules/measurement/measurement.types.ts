// 🏷️ Types

import type { NxProjectGraph } from "../../../neighborhood/neighborhood.types";
import type { NestjsExploredModule } from "../../../nestjs-project/nestjs-project.types";
import type { ResolvedCodependixConfiguration } from "@codependix/input";
import type {
  Neighborhood,
  NestjsModuleGraph,
  PythonImportGraph,
  TypescriptImportGraph,
  WorkspaceGraph,
} from "@codependix/interface";

/** The graphs a run has built, by project name. */
export interface BuiltGraphs {
  /** By the project's name, then those of the projects it was drawn among. */
  readonly neighborhoods: Map<string, Neighborhood>;
  readonly nestjs: Map<string, Promise<BuiltModuleGraph>>;
  /** By the names of the projects each was drawn over. */
  readonly nx: Map<string, WorkspaceGraph>;
  readonly python: Map<string, PythonImportGraph>;
  readonly typescript: Map<string, TypescriptImportGraph>;
}

/** One project's module graph, and the container tree it was reduced from. */
export interface BuiltModuleGraph {
  readonly graph: NestjsModuleGraph;
  readonly tree: NestjsExploredModule[];
}

/** One project's file imports, in each language it holds. */
export interface FileImportGraphs {
  readonly python: PythonImportGraph | undefined;
  readonly typescript: TypescriptImportGraph | undefined;
}

/** A project whose graph is built when first read. */
export type Measured<Project, Graph> = Project & { readonly read: () => Graph };

/** What measuring reads, and the graphs it has built so far. */
export interface MeasurementContext {
  readonly builtGraphs: BuiltGraphs;
  readonly configuration: Pick<
    ResolvedCodependixConfiguration,
    | "exclude"
    | "nestjsRootModules"
    | "nestjsSourceFolder"
    | "projectDetection"
    | "projectTsconfigPath"
  >;
  readonly graph: NxProjectGraph;
  /** The workspace root, absolute. */
  readonly workingDirectory: string;
}
