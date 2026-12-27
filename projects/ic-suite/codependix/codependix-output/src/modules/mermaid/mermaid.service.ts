import { Injectable } from "@nestjs/common";

import {
  FILE_IMPORTS_WORKSPACE_GRAPH_MERMAID_HEADER,
  FILE_IMPORTS_WORKSPACE_GRAPH_UNCONNECTED,
  MODULE_GRAPH_AMBIENT_LEGEND,
  MODULE_GRAPH_MERMAID_HEADER,
  MODULE_GRAPH_UNCONNECTED,
  NEIGHBORHOOD_IMPLICIT_LEGEND,
  NEIGHBORHOOD_MERMAID_HEADER,
  NEIGHBORHOOD_SUBJECT_STYLE,
  NEIGHBORHOOD_UNCONNECTED,
  NESTJS_MODULES_WORKSPACE_GRAPH_MERMAID_HEADER,
  NESTJS_MODULES_WORKSPACE_GRAPH_UNCONNECTED,
  PYTHON_DIAGRAM_LABEL,
  PYTHON_IMPORT_GRAPH_MERMAID_HEADER,
  PYTHON_IMPORT_GRAPH_UNCONNECTED,
  TYPESCRIPT_DIAGRAM_LABEL,
  TYPESCRIPT_IMPORT_GRAPH_MERMAID_HEADER,
  TYPESCRIPT_IMPORT_GRAPH_UNCONNECTED,
  WORKSPACE_GRAPH_MERMAID_HEADER,
  WORKSPACE_GRAPH_UNCONNECTED,
} from "./mermaid.constants";

import type {
  FileImportsWorkspaceGraph,
  Neighborhood,
  NeighborhoodEdge,
  NestjsModuleGraph,
  NestjsModulesWorkspaceGraph,
  PythonImportGraph,
  TypescriptImportGraph,
  WorkspaceGraph,
} from "@codependix/interface";

/**
 * Renders each built graph as a fenced mermaid diagram. It draws what it is handed and builds
 * nothing, so every diagram's edges and nodes arrive already sorted.
 */
@Injectable()
export class MermaidService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Renders every file-to-file edge as an arrow between file identifiers. */
  private renderFileEdges(
    edges: readonly { source: string; target: string }[],
  ): string[] {
    return edges.map(
      (edge) =>
        `  ${this.toFileIdentifier(edge.source)} --> ${this.toFileIdentifier(edge.target)}`,
    );
  }

  /** Renders one file as a mermaid node, labelled with its path. */
  private renderFileNode(fileName: string): string {
    return `  ${this.toFileIdentifier(fileName)}["${fileName}"]`;
  }

  /** Renders a module as a plain node, or a rounded one when it is ambient. */
  private renderModuleNode(
    moduleName: string,
    graph: NestjsModuleGraph,
  ): string {
    return graph.ambientModuleNames.includes(moduleName)
      ? `${moduleName}([${moduleName}])`
      : moduleName;
  }

  /** Renders one project edge, dotted when Nx inferred it from configuration. */
  private renderProjectEdge(edge: NeighborhoodEdge): string {
    const arrow = edge.implicit ? "-.->" : "-->";

    return `  ${this.toProjectIdentifier(edge.source)} ${arrow} ${this.toProjectIdentifier(edge.target)}`;
  }

  /** Declares one project node, labelled with the project name it stands for. */
  private renderProjectNode(projectName: string): string {
    return `  ${this.toProjectIdentifier(projectName)}["${projectName}"]`;
  }

  /** Renders one qualified module name as a mermaid node. */
  private renderQualifiedModuleNode(qualifiedModuleName: string): string {
    return `  ${this.toQualifiedModuleIdentifier(qualifiedModuleName)}["${qualifiedModuleName}"]`;
  }

  /** Sorts names into a stable order, dropping duplicates. */
  private sortNames(names: string[]): string[] {
    return [...new Set(names)].toSorted((first, second) =>
      first.localeCompare(second),
    );
  }

  /** Turns a file path into an identifier mermaid accepts. */
  private toFileIdentifier(fileName: string): string {
    return `file_${fileName.replaceAll(/[^\dA-Za-z]/gu, "_")}`;
  }

  /** Turns a project name into an identifier mermaid accepts. */
  private toProjectIdentifier(projectName: string): string {
    return projectName.replaceAll(/[^\dA-Za-z]/gu, "_");
  }

  /** Turns a qualified module name into an identifier mermaid accepts. */
  private toQualifiedModuleIdentifier(qualifiedModuleName: string): string {
    return `module_${qualifiedModuleName.replaceAll(/[^\dA-Za-z]/gu, "_")}`;
  }

  // 🌎 Public Methods

  /** Renders a project's file imports, one diagram for each language it holds, named where it holds two. */
  renderFileImports({
    python,
    typescript,
  }: {
    python: PythonImportGraph | undefined;
    typescript: TypescriptImportGraph | undefined;
  }): string {
    const pythonDiagram = python && this.renderPythonImportGraph(python);
    const typescriptDiagram =
      typescript && this.renderTypescriptImportGraph(typescript);

    return pythonDiagram === undefined || typescriptDiagram === undefined
      ? (typescriptDiagram ?? pythonDiagram ?? "")
      : [
          TYPESCRIPT_DIAGRAM_LABEL,
          typescriptDiagram,
          PYTHON_DIAGRAM_LABEL,
          pythonDiagram,
        ].join("\n\n");
  }

  /** Renders the whole-workspace file-level import graph as a mermaid diagram. */
  renderFileImportsWorkspaceGraph(
    workspaceGraph: FileImportsWorkspaceGraph,
  ): string {
    if (workspaceGraph.edges.length === 0) {
      return FILE_IMPORTS_WORKSPACE_GRAPH_UNCONNECTED;
    }

    return [
      "```mermaid",
      FILE_IMPORTS_WORKSPACE_GRAPH_MERMAID_HEADER,
      ...workspaceGraph.fileNames.map((fileName) =>
        this.renderFileNode(fileName),
      ),
      ...this.renderFileEdges(workspaceGraph.edges),
      "```",
    ].join("\n");
  }

  /** Renders a project's NestJS module graph as a fenced mermaid diagram. */
  renderModuleGraph(graph: NestjsModuleGraph): string {
    if (graph.nodes.length === 0) {
      return MODULE_GRAPH_UNCONNECTED;
    }

    const lines = [
      "```mermaid",
      MODULE_GRAPH_MERMAID_HEADER,
      ...graph.nodes.map(
        (node) => `  ${this.renderModuleNode(node.name, graph)}`,
      ),
      ...graph.edges.map((edge) => `  ${edge.source} --> ${edge.target}`),
      "```",
    ];

    if (graph.ambientModuleNames.length > 0) {
      lines.push("", MODULE_GRAPH_AMBIENT_LEGEND);
    }

    return lines.join("\n");
  }

  /** Renders a neighborhood as a fenced mermaid diagram. */
  renderNeighborhood(neighborhood: Neighborhood): string {
    if (neighborhood.edges.length === 0) {
      return NEIGHBORHOOD_UNCONNECTED;
    }

    const nodeNames = this.sortNames([
      ...neighborhood.dependencies,
      ...neighborhood.dependents,
      neighborhood.projectName,
    ]);
    const lines = [
      "```mermaid",
      NEIGHBORHOOD_MERMAID_HEADER,
      ...nodeNames.map((nodeName) => this.renderProjectNode(nodeName)),
      ...neighborhood.edges.map((edge) => this.renderProjectEdge(edge)),
      NEIGHBORHOOD_SUBJECT_STYLE,
      `  class ${this.toProjectIdentifier(neighborhood.projectName)} subject`,
      "```",
    ];

    if (neighborhood.edges.some((edge) => edge.implicit)) {
      lines.push("", NEIGHBORHOOD_IMPLICIT_LEGEND);
    }

    return lines.join("\n");
  }

  /** Renders the whole-workspace NestJS module graph as a mermaid diagram. */
  renderNestjsModulesWorkspaceGraph(
    workspaceGraph: NestjsModulesWorkspaceGraph,
  ): string {
    if (workspaceGraph.edges.length === 0) {
      return NESTJS_MODULES_WORKSPACE_GRAPH_UNCONNECTED;
    }

    return [
      "```mermaid",
      NESTJS_MODULES_WORKSPACE_GRAPH_MERMAID_HEADER,
      ...workspaceGraph.moduleNames.map((moduleName) =>
        this.renderQualifiedModuleNode(moduleName),
      ),
      ...workspaceGraph.edges.map(
        (edge) =>
          `  ${this.toQualifiedModuleIdentifier(edge.source)} --> ${this.toQualifiedModuleIdentifier(edge.target)}`,
      ),
      "```",
    ].join("\n");
  }

  /** Renders a Python import graph as a fenced mermaid diagram. */
  renderPythonImportGraph(graph: PythonImportGraph): string {
    if (graph.edges.length === 0) {
      return PYTHON_IMPORT_GRAPH_UNCONNECTED;
    }

    return [
      "```mermaid",
      PYTHON_IMPORT_GRAPH_MERMAID_HEADER,
      ...graph.fileNames.map((fileName) => this.renderFileNode(fileName)),
      ...this.renderFileEdges(graph.edges),
      "```",
    ].join("\n");
  }

  /** Renders a TypeScript import graph as a fenced mermaid diagram. */
  renderTypescriptImportGraph(graph: TypescriptImportGraph): string {
    if (graph.edges.length === 0) {
      return TYPESCRIPT_IMPORT_GRAPH_UNCONNECTED;
    }

    return [
      "```mermaid",
      TYPESCRIPT_IMPORT_GRAPH_MERMAID_HEADER,
      ...graph.fileNames.map((fileName) => this.renderFileNode(fileName)),
      ...this.renderFileEdges(graph.edges),
      "```",
    ].join("\n");
  }

  /** Renders the Workspace Graph as a fenced mermaid diagram. */
  renderWorkspaceGraph(workspaceGraph: WorkspaceGraph): string {
    if (workspaceGraph.edges.length === 0) {
      return WORKSPACE_GRAPH_UNCONNECTED;
    }

    const lines = [
      "```mermaid",
      WORKSPACE_GRAPH_MERMAID_HEADER,
      ...workspaceGraph.projectNames.map((projectName) =>
        this.renderProjectNode(projectName),
      ),
      ...workspaceGraph.edges.map((edge) => this.renderProjectEdge(edge)),
      "```",
    ];

    if (workspaceGraph.edges.some((edge) => edge.implicit)) {
      lines.push("", NEIGHBORHOOD_IMPLICIT_LEGEND);
    }

    return lines.join("\n");
  }
}
