import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { NeighborhoodService } from "../neighborhood/neighborhood.service";

import { WorkspaceGraphService } from "./workspace-graph.service";

import type { NxProject } from "../neighborhood/neighborhood.types";
import type { ProjectGraph } from "@nx/devkit";

/** Builds a project graph from a name-to-dependency-names map. */
function buildGraph(
  dependencies: Record<string, [string, string][]>,
): ProjectGraph {
  const names = new Set([
    ...Object.keys(dependencies),
    ...Object.values(dependencies).flatMap((edges) =>
      edges.map(([target]) => target),
    ),
  ]);

  return {
    dependencies: Object.fromEntries(
      Object.entries(dependencies).map(([source, edges]) => [
        source,
        edges.map(([target, type]) => ({ source, target, type })),
      ]),
    ),
    nodes: Object.fromEntries(
      [...names].map((name) => [
        name,
        { data: { root: `packages/${name}` }, name, type: "lib" },
      ]),
    ),
  };
}

/** Names the projects a graph holds. */
function buildProjects(names: string[]): NxProject[] {
  return names.map((name) => ({
    absoluteRoot: `/workspace/packages/${name}`,
    name,
    tags: [],
  }));
}

describe(WorkspaceGraphService, () => {
  let service: WorkspaceGraphService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(WorkspaceGraphService, {
      providers: [NeighborhoodService],
    }));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(WorkspaceGraphService, {
      providers: [NeighborhoodService],
    });

    expect(instance).toBeInstanceOf(WorkspaceGraphService);
  });

  describe("buildWorkspaceGraph", () => {
    it("names every project the workspace holds, sorted", () => {
      const graph = buildGraph({});

      expect(
        service.buildWorkspaceGraph(
          graph,
          buildProjects(["logger", "caelundas"]),
        ).projectNames,
      ).toStrictEqual(["caelundas", "logger"]);
    });

    it("collects every edge between two workspace projects", () => {
      const graph = buildGraph({
        caelundas: [["logger", "static"]],
        lexico: [["lexico-components", "static"]],
      });

      const workspaceGraph = service.buildWorkspaceGraph(
        graph,
        buildProjects(["caelundas", "logger", "lexico", "lexico-components"]),
      );

      expect(workspaceGraph.edges).toStrictEqual([
        { implicit: false, source: "caelundas", target: "logger" },
        { implicit: false, source: "lexico", target: "lexico-components" },
      ]);
    });

    it("leaves out edges to a project outside the workspace", () => {
      const graph = buildGraph({ caelundas: [["npm:rxjs", "static"]] });

      expect(
        service.buildWorkspaceGraph(graph, buildProjects(["caelundas"])).edges,
      ).toStrictEqual([]);
    });

    it("leaves out a project's edge to itself", () => {
      const graph = buildGraph({ caelundas: [["caelundas", "static"]] });

      expect(
        service.buildWorkspaceGraph(graph, buildProjects(["caelundas"])).edges,
      ).toStrictEqual([]);
    });

    // Nx reports the same pair twice when a static import is also declared as
    // an implicit dependency; the import is the stronger statement.
    it("keeps a pair static when it is declared both ways", () => {
      const graph = buildGraph({
        lexico: [
          ["lexico-components", "implicit"],
          ["lexico-components", "static"],
        ],
      });

      expect(
        service.buildWorkspaceGraph(
          graph,
          buildProjects(["lexico", "lexico-components"]),
        ).edges,
      ).toStrictEqual([
        { implicit: false, source: "lexico", target: "lexico-components" },
      ]);
    });

    it("marks an edge Nx only inferred from configuration as implicit", () => {
      const graph = buildGraph({ lexico: [["lexico-components", "implicit"]] });

      expect(
        service.buildWorkspaceGraph(
          graph,
          buildProjects(["lexico", "lexico-components"]),
        ).edges[0]?.implicit,
      ).toBe(true);
    });
  });
});
