import { Injectable } from "@nestjs/common";

import { NeighborhoodService } from "../../../../../neighborhood/neighborhood.service";

import type {
  NxProject,
  NxProjectGraph,
} from "../../../../../neighborhood/neighborhood.types";
import type { WorkspaceGraph } from "@codependix/interface";

/**
 * Builds the whole-repository Nx dependency graph, with every project and edge. It reuses
 * `NeighborhoodService`'s node and edge rendering, so the two graphs draw them alike.
 */
@Injectable()
export class WorkspaceGraphService {
  // 🏗 Dependency Injection

  constructor(private readonly neighborhoodService: NeighborhoodService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Builds the Workspace Graph from one read of the Nx project graph. */
  buildWorkspaceGraph(
    graph: NxProjectGraph,
    projects: NxProject[],
  ): WorkspaceGraph {
    const knownNames = new Set(projects.map((project) => project.name));
    const edges = this.neighborhoodService.collectEdges(graph, knownNames);

    return {
      edges: edges.toSorted((first, second) =>
        this.neighborhoodService.compareEdges(first, second),
      ),
      projectNames: this.neighborhoodService.sortNames(
        projects.map((project) => project.name),
      ),
    };
  }
}
