import { Injectable } from "@nestjs/common";

import { describeRoot } from "../../../../../run-context/run-context.constants";

import type { NxProject } from "../../../../../../../neighborhood/neighborhood.types";
import type { FileImportGraph } from "../../../../../../../project-files/project-files.types";
import type { BoundaryGraph } from "../../../../boundaries.types";
import type { FileImportsLevel } from "../../boundary-check.types";
import type { NestjsModuleGraph, WorkspaceGraph } from "@codependix/interface";

/**
 * Flattens each of codependix's four graphs into the one shape rules read. The adapters live
 * here, not in the boundaries package, which would otherwise need `@nestjs/core` and `typescript`
 * to name the types. Each node says only what its level knows.
 */
@Injectable()
export class BoundaryGraphService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Adapts one project's file-level import graph, the same in both languages. */
  public buildFileImportsGraph(
    graph: FileImportGraph,
    level: FileImportsLevel,
  ): BoundaryGraph {
    return {
      edges: graph.edges,
      level,
      nodes: graph.fileNames.map((fileName) => ({
        id: fileName,
        path: fileName,
        project: graph.projectName,
      })),
      scope: graph.projectName,
    };
  }

  /**
   * Adapts one project's NestJS module graph.
   *
   * Nodes carry a name, their project-relative declaring file path, and the
   * project name they belong to.
   */
  public buildNestjsGraph(graph: NestjsModuleGraph): BoundaryGraph {
    return {
      edges: graph.edges,
      level: "nestjsModules",
      nodes: graph.nodes.map((node) => ({
        id: node.name,
        path: node.declaringFile,
        project: graph.projectName,
      })),
      scope: graph.projectName,
    };
  }

  /**
   * Adapts the whole-workspace Nx graph, since a rule describes the whole graph. Tags come from
   * the projects, the reason this level exists.
   */
  public buildNxGraph(args: {
    projects: readonly NxProject[];
    scope: string;
    workingDirectory: string;
    workspaceGraph: WorkspaceGraph;
  }): BoundaryGraph {
    const projectsByName = new Map(
      args.projects.map((project) => [project.name, project]),
    );

    return {
      edges: args.workspaceGraph.edges,
      level: "nxProjects",
      nodes: args.workspaceGraph.projectNames.map((name) => {
        const project = projectsByName.get(name);

        return {
          id: name,
          path: project && describeRoot(args.workingDirectory, project),
          project: name,
          tags: project?.tags,
        };
      }),
      scope: args.scope,
    };
  }
}
