import { Injectable } from "@nestjs/common";

import { MeasurementService } from "../measurement/measurement.service";

import type { PathQueryArguments } from "./path-query.types";
import type { CombinedPathResults } from "@codependix/interface";

/**
 * Searches for connecting paths between two nodes in codependix graphs.
 */
@Injectable()
export class PathQueryService {
  // 🏗 Dependency Injection

  constructor(private readonly measurementService: MeasurementService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Queries the file-imports workspace graph for a path between two files. */
  private queryFileImports(args: PathQueryArguments): null | string[] {
    const graph = this.measurementService.measureFileImports(
      args.context,
      args.context.selectedProjects,
    );

    return this.findShortestPath({
      ...args,
      edges: graph.edges,
      nodes: graph.fileNames,
    });
  }

  /** Queries the NestJS modules workspace graph for a path between two modules. */
  private async queryNestjsModules(
    args: PathQueryArguments,
  ): Promise<null | string[]> {
    const graph = await this.measurementService.measureNestjsModules(
      args.context,
      args.context.selectedProjects,
    );

    return this.findShortestPath({
      ...args,
      edges: graph.edges,
      nodes: graph.moduleNames,
    });
  }

  /** Queries the Nx project graph for a path between two projects. */
  private queryNxProjects(args: PathQueryArguments): null | string[] {
    const workspaceGraph = this.measurementService.measureNxProjects(
      args.context,
      args.context.selectedProjects,
    );

    return this.findShortestPath({
      ...args,
      edges: workspaceGraph.edges,
      nodes: workspaceGraph.projectNames,
    });
  }

  /** Runs deterministic breadth-first search to find the shortest path. */
  private searchBfs(
    from: string,
    to: string,
    edges: readonly { source: string; target: string }[],
  ): null | string[] {
    const outgoing = new Map<string, string[]>();

    for (const { source, target } of edges) {
      outgoing.set(source, [...(outgoing.get(source) ?? []), target]);
    }

    // Walked as it grows: a map keeps each node in the order it was reached.
    const paths = new Map([[from, [from]]]);

    for (const [current, path] of paths) {
      if (current === to) return path;

      const targets = outgoing.get(current) ?? [];

      for (const neighbor of targets.toSorted()) {
        if (!paths.has(neighbor)) paths.set(neighbor, [...path, neighbor]);
      }
    }

    return null;
  }

  /**
   * Finds the shortest directed path between two nodes in a given edge set.
   */
  public findShortestPath(args: {
    edges: readonly { source: string; target: string }[];
    from: string;
    nodes?: readonly string[] | undefined;
    to: string;
  }): null | string[] {
    const { edges, from, nodes = [], to } = args;
    const known = new Set([
      ...nodes,
      ...edges.flatMap(({ source, target }) => [source, target]),
    ]);

    if (!known.has(from) || !known.has(to)) return null;

    return this.searchBfs(from, to, edges);
  }

  // 🌎 Public Methods

  /**
   * Queries every enabled graph type for a connecting path between two nodes.
   */
  async query(args: PathQueryArguments): Promise<CombinedPathResults> {
    const { context, from, to } = args;
    const results: CombinedPathResults = {};

    if (context.enabledGraphTypes.has("nxProjects")) {
      results.nxProjects = {
        from,
        path: this.queryNxProjects(args),
        to,
      };
    }

    if (context.enabledGraphTypes.has("fileImports")) {
      results.fileImports = {
        from,
        path: this.queryFileImports(args),
        to,
      };
    }

    if (context.enabledGraphTypes.has("nestjsModules")) {
      results.nestjsModules = {
        from,
        path: await this.queryNestjsModules(args),
        to,
      };
    }

    return results;
  }
}
