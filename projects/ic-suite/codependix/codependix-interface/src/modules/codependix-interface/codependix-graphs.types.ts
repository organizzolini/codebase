// 🏷️ Types

import type { CodependixGraphType } from "./codependix-interface.types";

/** Every active graph type's path query outcome, keyed by type. */
export type CombinedPathResults = Partial<
  Record<CodependixGraphType, PathQueryResult>
>;

/** Whole-workspace file import graph, with each file qualified by project. */
export interface FileImportsWorkspaceGraph {
  /** Every drawn import relationship, sorted so the diagram never churns. */
  readonly edges: FileImportsWorkspaceGraphEdge[];
  /** Every file in the graph, qualified by project and sorted. */
  readonly fileNames: string[];
}

/** One file importing another, both qualified by the project they belong to. */
export interface FileImportsWorkspaceGraphEdge {
  readonly source: string;
  readonly target: string;
}

/** One-hop Nx neighbors: its needs and its dependents. */
export interface Neighborhood {
  /** Projects this one depends on, sorted. */
  readonly dependencies: string[];
  /** Projects that depend on this one, sorted. */
  readonly dependents: string[];
  /** Every edge to draw, sorted. */
  readonly edges: NeighborhoodEdge[];
  /** The project the neighborhood is centered on. */
  readonly projectName: string;
}

/** One project depending on another. */
export interface NeighborhoodEdge {
  /** True when Nx inferred the dependency from configuration, not from code. */
  readonly implicit: boolean;
  readonly source: string;
  readonly target: string;
}

/** NestJS module graph of one project, as names and edges. */
export interface NestjsModuleGraph {
  /**
   * Modules every other module imports. Their edges are left out, so the
   * diagram looks sparser than the container.
   */
  readonly ambientModuleNames: string[];
  /** Every drawn import relationship, sorted so the diagram is stable. */
  readonly edges: NestjsModuleGraphEdge[];
  /** Modules left with no drawn edge in either direction. */
  readonly isolatedModuleNames: string[];
  /** Every module node in the graph, sorted. */
  readonly nodes: NestjsModuleGraphNode[];
  /** The project the graph was built from. */
  readonly projectName: string;
}

/** One module importing another. */
export interface NestjsModuleGraphEdge {
  readonly source: string;
  readonly target: string;
}

/** One module in a NestJS project's module import graph. */
export interface NestjsModuleGraphNode {
  /** Path to the file declaring the module class, relative to the project root. */
  readonly declaringFile: string;
  /** The module class name. */
  readonly name: string;
}

/** Workspace NestJS module graph; nodes are qualified by project. */
export interface NestjsModulesWorkspaceGraph {
  /** Every drawn import relationship, sorted so the diagram never churns. */
  readonly edges: NestjsModulesWorkspaceGraphEdge[];
  /** Every module in the graph, qualified by project and sorted. */
  readonly moduleNames: string[];
}

/** One module importing another, both qualified by the project they belong to. */
export interface NestjsModulesWorkspaceGraphEdge {
  readonly source: string;
  readonly target: string;
}

/** The JSON shape a single project's Nx neighborhood export is written as. */
export interface NxNeighborhoodExport {
  dependencies: string[];
  dependents: string[];
  edges: Neighborhood["edges"];
  projectName: string;
}

/** The outcome of querying a connecting path for one graph type. */
export interface PathQueryResult {
  from: string;
  path: null | string[];
  to: string;
}

/** Python file import graph, shaped like the TypeScript one. */
export interface PythonImportGraph {
  /** Every drawn import relationship, sorted so the diagram never churns. */
  readonly edges: PythonImportGraphEdge[];
  /** Every source file in the graph, project-relative and sorted. */
  readonly fileNames: string[];
  /** Files left with no drawn edge in either direction. */
  readonly isolatedFileNames: string[];
  /** The project the graph was built from. */
  readonly projectName: string;
}

/** One file importing another, both paths project-relative. */
export interface PythonImportGraphEdge {
  readonly source: string;
  readonly target: string;
}

/** TypeScript file import graph; edges leaving the project are omitted. */
export interface TypescriptImportGraph {
  /** Every drawn import relationship, sorted so the diagram never churns. */
  readonly edges: TypescriptImportGraphEdge[];
  /** Every source file in the graph, project-relative and sorted. */
  readonly fileNames: string[];
  /** Files left with no drawn edge in either direction. */
  readonly isolatedFileNames: string[];
  /** The project the graph was built from. */
  readonly projectName: string;
}

/** One file importing another, both paths project-relative. */
export interface TypescriptImportGraphEdge {
  readonly source: string;
  readonly target: string;
}

/** The whole-repository Nx dependency graph: every project and every edge. */
export interface WorkspaceGraph {
  /** Every edge between two workspace projects, sorted. */
  readonly edges: NeighborhoodEdge[];
  /** Every project name the graph knows, sorted. */
  readonly projectNames: string[];
}
