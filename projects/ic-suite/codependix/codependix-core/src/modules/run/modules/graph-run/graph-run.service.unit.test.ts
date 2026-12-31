import { createMock } from "@golevelup/ts-vitest";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { createTemporaryDirectory } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { buildGraphRunContext } from "../../../../../testing/graph-run-context";

import { GraphRunService } from "./graph-run.service";
import { ProjectGraphsService } from "./modules/project-graphs/project-graphs.service";
import { WorkspaceGraphsService } from "./modules/workspace-graphs/workspace-graphs.service";

import type { GraphRunContext } from "../run-context/run-context.types";
import type { GraphRunOutcome, ProjectRunResult } from "@codependix/interface";

/** Builds the result of a graph that is up to date. */
function buildCurrentResult(projectName: string): ProjectRunResult {
  return { isCurrent: true, projectName, staleExports: [], stalePaths: [] };
}

describe(GraphRunService, () => {
  let service: GraphRunService;
  let projectGraphsService: ProjectGraphsService;
  let workspaceGraphsService: WorkspaceGraphsService;
  let projectRoot: string;

  /** Builds a run rooted at this test's own directory. */
  function buildContext(
    overrides: Partial<GraphRunContext> = {},
  ): GraphRunContext {
    return buildGraphRunContext(projectRoot, overrides);
  }

  /**
   * A fresh, empty outcome, never shared: `GraphRunService` mutates its arrays.
   */
  function emptyOutcome(): GraphRunOutcome {
    return { failures: [], results: [] };
  }

  beforeAll(async () => {
    projectGraphsService = createMock<ProjectGraphsService>();
    workspaceGraphsService = createMock<WorkspaceGraphsService>();

    ({ instance: service } = await buildTestingModule(GraphRunService, {
      providers: [
        { provide: ProjectGraphsService, useValue: projectGraphsService },
        { provide: WorkspaceGraphsService, useValue: workspaceGraphsService },
      ],
    }));
  });

  beforeEach(() => {
    projectRoot = createTemporaryDirectory("graph-run-service");

    vi.mocked(projectGraphsService.exportNxProjectsGraphs).mockResolvedValue(
      emptyOutcome(),
    );
    vi.mocked(projectGraphsService.exportFileImportsProjects).mockResolvedValue(
      emptyOutcome(),
    );
    vi.mocked(
      projectGraphsService.exportNestjsModulesProjects,
    ).mockResolvedValue(emptyOutcome());
    vi.mocked(workspaceGraphsService.exportNxWorkspaceGraph).mockResolvedValue({
      entry: undefined,
      result: undefined,
    });
    vi.mocked(
      workspaceGraphsService.exportFileImportsWorkspaceGraph,
    ).mockResolvedValue({
      entry: undefined,
      result: undefined,
    });
    vi.mocked(
      workspaceGraphsService.exportNestjsModulesWorkspaceGraph,
    ).mockResolvedValue({
      entry: undefined,
      result: undefined,
    });
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(GraphRunService, {
      providers: [
        { provide: ProjectGraphsService, useValue: projectGraphsService },
        { provide: WorkspaceGraphsService, useValue: workspaceGraphsService },
      ],
    });

    expect(instance).toBeInstanceOf(GraphRunService);
  });

  describe.each([
    {
      method: "exportNxGraphs",
      projects: "exportNxProjectsGraphs",
      workspace: "exportNxWorkspaceGraph",
    },
    {
      method: "exportImportGraphs",
      projects: "exportFileImportsProjects",
      workspace: "exportFileImportsWorkspaceGraph",
    },
    {
      method: "exportNestjsGraphs",
      projects: "exportNestjsModulesProjects",
      workspace: "exportNestjsModulesWorkspaceGraph",
    },
  ] as const)("$method", ({ method, projects, workspace }) => {
    beforeEach(() => {
      vi.mocked(projectGraphsService[projects]).mockResolvedValue({
        failures: [],
        results: [buildCurrentResult("a")],
      });
    });

    it("delegates the per-project pass to ProjectGraphsService", async () => {
      const context = buildContext();

      await service[method](context);

      expect(projectGraphsService[projects]).toHaveBeenCalledWith(context);
    });

    it("combines the per-project outcome with the workspace graph's entry and result", async () => {
      const entry = { json: { edges: [] }, markdown: "```mermaid\n```" };

      vi.mocked(workspaceGraphsService[workspace]).mockResolvedValue({
        entry,
        result: buildCurrentResult("workspace"),
      });

      const outcome = await service[method](buildContext());

      expect(outcome).toStrictEqual({
        failures: [],
        results: [buildCurrentResult("a"), buildCurrentResult("workspace")],
        workspaceEntry: entry,
      });
    });

    it("records a failure building the workspace graph without losing the project results", async () => {
      vi.mocked(workspaceGraphsService[workspace]).mockRejectedValue(
        new Error("failed to build workspace graph"),
      );

      const outcome = await service[method](buildContext());

      expect(outcome.results).toStrictEqual([buildCurrentResult("a")]);
      expect(outcome.failures).toStrictEqual([
        { error: "failed to build workspace graph", projectName: "workspace" },
      ]);
      expect(outcome.workspaceEntry).toBeUndefined();
    });
  });

  describe("exportGraphs", () => {
    it("aggregates the results and failures from all three passes", async () => {
      vi.mocked(projectGraphsService.exportNxProjectsGraphs).mockResolvedValue({
        failures: [{ error: "nx-boom", projectName: "a" }],
        results: [buildCurrentResult("b")],
      });
      vi.mocked(
        projectGraphsService.exportNestjsModulesProjects,
      ).mockResolvedValue({
        failures: [],
        results: [
          {
            isCurrent: false,
            projectName: "c",
            staleExports: [],
            stalePaths: ["c"],
          },
        ],
      });
      vi.mocked(
        projectGraphsService.exportFileImportsProjects,
      ).mockResolvedValue({
        failures: [{ error: "import-boom", projectName: "d" }],
        results: [],
      });
      const { outcome } = await service.exportGraphs(buildContext());

      expect(outcome).toStrictEqual({
        failures: [
          { error: "nx-boom", projectName: "a" },
          { error: "import-boom", projectName: "d" },
        ],
        results: [
          buildCurrentResult("b"),
          {
            isCurrent: false,
            projectName: "c",
            staleExports: [],
            stalePaths: ["c"],
          },
        ],
      });
    });

    it("collects each active type's whole-workspace entry into combinedGraphs, keyed by graph type", async () => {
      vi.mocked(
        workspaceGraphsService.exportNxWorkspaceGraph,
      ).mockResolvedValue({
        entry: { json: { nx: true }, markdown: "nx-markdown" },
        result: undefined,
      });
      vi.mocked(
        workspaceGraphsService.exportFileImportsWorkspaceGraph,
      ).mockResolvedValue({
        entry: { json: { fileImports: true }, markdown: "imports-markdown" },
        result: undefined,
      });
      vi.mocked(
        workspaceGraphsService.exportNestjsModulesWorkspaceGraph,
      ).mockResolvedValue({
        entry: { json: { nestjsModules: true }, markdown: "nestjs-markdown" },
        result: undefined,
      });

      const { combinedGraphs } = await service.exportGraphs(buildContext());

      expect(combinedGraphs).toStrictEqual({
        fileImports: {
          json: { fileImports: true },
          markdown: "imports-markdown",
        },
        nestjsModules: {
          json: { nestjsModules: true },
          markdown: "nestjs-markdown",
        },
        nxProjects: { json: { nx: true }, markdown: "nx-markdown" },
      });
    });

    it("drops a graph type from combinedGraphs when its workspace entry is undefined", async () => {
      const { combinedGraphs } = await service.exportGraphs(buildContext());

      expect(combinedGraphs).toStrictEqual({});
    });

    it("hands every pass the context it was given", async () => {
      const context = buildContext({ mode: "check" });

      await service.exportGraphs(context);

      expect(projectGraphsService.exportNxProjectsGraphs).toHaveBeenCalledWith(
        context,
      );
    });

    // 🎛️ Graph-type toggles

    it("skips the nx pass entirely when nxProjects is disabled", async () => {
      const { outcome } = await service.exportGraphs(
        buildContext({
          enabledGraphTypes: new Set(["fileImports", "nestjsModules"]),
        }),
      );

      expect(
        projectGraphsService.exportNxProjectsGraphs,
      ).not.toHaveBeenCalled();
      expect(outcome).toStrictEqual({ failures: [], results: [] });
    });

    it("skips the nestjs pass entirely when nestjsModules is disabled", async () => {
      await service.exportGraphs(
        buildContext({
          enabledGraphTypes: new Set(["fileImports", "nxProjects"]),
        }),
      );

      expect(
        projectGraphsService.exportNestjsModulesProjects,
      ).not.toHaveBeenCalled();
    });

    it("skips both import passes entirely when fileImports is disabled", async () => {
      await service.exportGraphs(
        buildContext({
          enabledGraphTypes: new Set(["nestjsModules", "nxProjects"]),
        }),
      );

      expect(
        projectGraphsService.exportFileImportsProjects,
      ).not.toHaveBeenCalled();
    });
  });
});
