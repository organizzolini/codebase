import { Injectable } from "@nestjs/common";

import { NESTJS_MODULES_WORKSPACE_GRAPH_QUALIFIER_SEPARATOR } from "./nestjs-modules-workspace-graph.constants";

import type {
  NestjsModuleGraph,
  NestjsModulesWorkspaceGraph,
  NestjsModulesWorkspaceGraphEdge,
} from "@codependix/interface";

/**
 * Builds the whole-workspace NestJS module graph, combining every project's module graph
 * into one. Each node is qualified with its project, since a class name alone is not
 * unique across the workspace. Ambient-module edges are already dropped per project.
 */
@Injectable()
export class NestjsModulesWorkspaceGraphService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Sorts edges by source then target so a rendered diagram never churns. */
  private compareEdges(
    first: NestjsModulesWorkspaceGraphEdge,
    second: NestjsModulesWorkspaceGraphEdge,
  ): number {
    return (
      first.source.localeCompare(second.source) ||
      first.target.localeCompare(second.target)
    );
  }

  /** Qualifies a module's class name with the project it belongs to. */
  private qualifyModuleName(projectName: string, moduleName: string): string {
    return `${projectName}${NESTJS_MODULES_WORKSPACE_GRAPH_QUALIFIER_SEPARATOR}${moduleName}`;
  }

  /** Sorts names into a stable order. */
  private sortNames(names: string[]): string[] {
    return [...names].toSorted((first, second) => first.localeCompare(second));
  }

  // 🌎 Public Methods

  /**
   * Builds the whole-workspace NestJS module graph from every discovered
   * NestJS project's own already-built module graph.
   */
  buildWorkspaceGraph(
    graphs: NestjsModuleGraph[],
  ): NestjsModulesWorkspaceGraph {
    const moduleNames = this.sortNames(
      graphs.flatMap((graph) =>
        graph.nodes.map((node) =>
          this.qualifyModuleName(graph.projectName, node.name),
        ),
      ),
    );
    const edges = graphs
      .flatMap((graph) =>
        graph.edges.map((edge) => ({
          source: this.qualifyModuleName(graph.projectName, edge.source),
          target: this.qualifyModuleName(graph.projectName, edge.target),
        })),
      )
      .toSorted((first, second) => this.compareEdges(first, second));

    return { edges, moduleNames };
  }
}
