import { Injectable } from "@nestjs/common";

import { FILE_IMPORTS_WORKSPACE_GRAPH_QUALIFIER_SEPARATOR } from "./file-imports-workspace-graph.constants";

import type {
  FileImportsWorkspaceGraph,
  FileImportsWorkspaceGraphEdge,
  PythonImportGraph,
  TypescriptImportGraph,
} from "@codependix/interface";

/**
 * Builds the whole-workspace file-level import graph, combining every TypeScript and
 * Python project's import graph into one. Each node is qualified with its project,
 * since a file name alone is not unique across the workspace.
 */
@Injectable()
export class FileImportsWorkspaceGraphService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Sorts edges by source then target so a rendered diagram never churns. */
  private compareEdges(
    first: FileImportsWorkspaceGraphEdge,
    second: FileImportsWorkspaceGraphEdge,
  ): number {
    return (
      first.source.localeCompare(second.source) ||
      first.target.localeCompare(second.target)
    );
  }

  /** Qualifies a project-relative file name with the project it belongs to. */
  private qualifyFileName(projectName: string, fileName: string): string {
    return `${projectName}${FILE_IMPORTS_WORKSPACE_GRAPH_QUALIFIER_SEPARATOR}${fileName}`;
  }

  /** Sorts names into a stable order. */
  private sortNames(names: string[]): string[] {
    return [...names].toSorted((first, second) => first.localeCompare(second));
  }

  // 🌎 Public Methods

  /**
   * Builds the whole-workspace file-level import graph from every discovered
   * TypeScript and Python project's own already-built import graph.
   */
  buildWorkspaceGraph(args: {
    pythonGraphs: PythonImportGraph[];
    typescriptGraphs: TypescriptImportGraph[];
  }): FileImportsWorkspaceGraph {
    const graphs = [...args.typescriptGraphs, ...args.pythonGraphs];
    const fileNames = this.sortNames(
      graphs.flatMap((graph) =>
        graph.fileNames.map((fileName) =>
          this.qualifyFileName(graph.projectName, fileName),
        ),
      ),
    );
    const edges = graphs
      .flatMap((graph) =>
        graph.edges.map((edge) => ({
          source: this.qualifyFileName(graph.projectName, edge.source),
          target: this.qualifyFileName(graph.projectName, edge.target),
        })),
      )
      .toSorted((first, second) => this.compareEdges(first, second));

    return { edges, fileNames };
  }
}
