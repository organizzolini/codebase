import { createMock } from "@golevelup/ts-vitest";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { createTemporaryDirectory } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { NeighborhoodService } from "../../../neighborhood/neighborhood.service";
import { createBuiltGraphs } from "../graph-reader/graph-reader.constants";

import { GraphRunService } from "./graph-run.service";
import { ProjectGraphsService } from "./modules/project-graphs/project-graphs.service";
import { PythonImportsService } from "./modules/python-imports/python-imports.service";
import { WorkspaceGraphsService } from "./modules/workspace-graphs/workspace-graphs.service";

import type { GraphRunContext } from "../run-context/run-context.types";
import type { GraphRunOutcome, Neighborhood } from "@codependix/interface";

describe(GraphRunService, () => {
  let service: GraphRunService;
  let neighborhoodService: NeighborhoodService;
  let projectGraphsService: ProjectGraphsService;
  let pythonImportsService: PythonImportsService;
  let workspaceGraphsService: WorkspaceGraphsService;
  let projectRoot: string;

  /**
   * Builds a `GraphRunContext` a test can override selected fields of. `selectedProjects`
   * follows `projects` unless overridden.
   */
  function buildContext(
    overrides: Partial<GraphRunContext> = {},
  ): GraphRunContext {
    const projects = overrides.projects ?? [
      { absoluteRoot: projectRoot, name: "codependix-nx", tags: [] },
    ];

    return {
      buildProjects: projects,
      builtGraphs: createBuiltGraphs(),
      configuration: {
        boundaries: {
          fileImports: { python: [], typescript: [] },
          nestjsModules: [],
          nxProjects: [],
        },
        exclude: [],
        include: ["**"],
        nestjsRootModules: {},
        projectConfigurationPath: "codependix.config.ts",
        projectGraph: undefined,
        projectTsconfigPath: "tsconfig.json",
        selection: { dependencies: true, projects: [], tags: [] },
        workspace: {},
      },
      enabledGraphTypes: new Set([
        "fileImports",
        "nestjsModules",
        "nxProjects",
      ]),
      graph: { dependencies: {}, nodes: {} },
      mode: "write",
      projectConfigurations: new Map(),
      projects,
      selectedProjects: projects,
      workingDirectory: projectRoot,
      ...overrides,
    };
  }

  /**
   * A fresh, empty outcome, never shared: `GraphRunService` mutates its arrays.
   */
  function emptyOutcome(): GraphRunOutcome {
    return { failures: [], results: [] };
  }

  beforeAll(async () => {
    neighborhoodService = createMock<NeighborhoodService>();
    projectGraphsService = createMock<ProjectGraphsService>();
    pythonImportsService = createMock<PythonImportsService>();
    workspaceGraphsService = createMock<WorkspaceGraphsService>();

    ({ instance: service } = await buildTestingModule(GraphRunService, {
      providers: [
        { provide: NeighborhoodService, useValue: neighborhoodService },
        { provide: ProjectGraphsService, useValue: projectGraphsService },
        { provide: PythonImportsService, useValue: pythonImportsService },
        { provide: WorkspaceGraphsService, useValue: workspaceGraphsService },
      ],
    }));
  });

  beforeEach(() => {
    projectRoot = createTemporaryDirectory("graph-run-service");

    vi.mocked(neighborhoodService.buildNeighborhoods).mockReturnValue(
      new Map<string, Neighborhood>(),
    );
    vi.mocked(projectGraphsService.exportNxProjectsGraphs).mockReturnValue(
      emptyOutcome(),
    );
    vi.mocked(projectGraphsService.exportFileImportsProjects).mockReturnValue(
      emptyOutcome(),
    );
    vi.mocked(
      projectGraphsService.exportNestjsModulesProjects,
    ).mockResolvedValue(emptyOutcome());
    vi.mocked(workspaceGraphsService.exportNxWorkspaceGraph).mockReturnValue({
      entry: undefined,
      result: undefined,
    });
    vi.mocked(
      workspaceGraphsService.exportFileImportsWorkspaceGraph,
    ).mockReturnValue({
      entry: undefined,
      result: undefined,
    });
    vi.mocked(
      workspaceGraphsService.exportNestjsModulesWorkspaceGraph,
    ).mockResolvedValue({
      entry: undefined,
      result: undefined,
    });
    vi.mocked(pythonImportsService.exportGraphs).mockReturnValue(
      emptyOutcome(),
    );
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(GraphRunService, {
      providers: [
        { provide: NeighborhoodService, useValue: neighborhoodService },
        { provide: ProjectGraphsService, useValue: projectGraphsService },
        { provide: PythonImportsService, useValue: pythonImportsService },
        { provide: WorkspaceGraphsService, useValue: workspaceGraphsService },
      ],
    });

    expect(instance).toBeInstanceOf(GraphRunService);
  });

  describe("exportNxGraphs", () => {
    it("builds neighborhoods and delegates the per-project pass to ProjectGraphsService", () => {
      const context = buildContext();

      service.exportNxGraphs(context);

      expect(neighborhoodService.buildNeighborhoods).toHaveBeenCalledWith(
        context.graph,
        context.projects,
      );
      expect(projectGraphsService.exportNxProjectsGraphs).toHaveBeenCalledWith({
        context,
        neighborhoods: new Map<string, Neighborhood>(),
      });
    });

    it("combines the per-project outcome with the workspace graph's entry and result", () => {
      vi.mocked(projectGraphsService.exportNxProjectsGraphs).mockReturnValue({
        failures: [],
        results: [
          {
            isCurrent: true,
            projectName: "a",
            staleExports: [],
            stalePaths: [],
          },
        ],
      });
      vi.mocked(workspaceGraphsService.exportNxWorkspaceGraph).mockReturnValue({
        entry: { json: { projectNames: [] }, markdown: "```mermaid\n```" },
        result: {
          isCurrent: true,
          projectName: "workspace",
          staleExports: [],
          stalePaths: [],
        },
      });

      const outcome = service.exportNxGraphs(buildContext());

      expect(outcome).toStrictEqual({
        failures: [],
        results: [
          {
            isCurrent: true,
            projectName: "a",
            staleExports: [],
            stalePaths: [],
          },
          {
            isCurrent: true,
            projectName: "workspace",
            staleExports: [],
            stalePaths: [],
          },
        ],
        workspaceEntry: {
          json: { projectNames: [] },
          markdown: "```mermaid\n```",
        },
      });
    });

    it("records a failure building the workspace graph without losing the project results", () => {
      vi.mocked(projectGraphsService.exportNxProjectsGraphs).mockReturnValue({
        failures: [],
        results: [
          {
            isCurrent: true,
            projectName: "a",
            staleExports: [],
            stalePaths: [],
          },
        ],
      });
      vi.mocked(
        workspaceGraphsService.exportNxWorkspaceGraph,
      ).mockImplementation(() => {
        throw new Error("failed to build workspace graph");
      });

      const outcome = service.exportNxGraphs(buildContext());

      expect(outcome.results).toStrictEqual([
        {
          isCurrent: true,
          projectName: "a",
          staleExports: [],
          stalePaths: [],
        },
      ]);
      expect(outcome.failures).toStrictEqual([
        { error: "failed to build workspace graph", projectName: "workspace" },
      ]);
      expect(outcome.workspaceEntry).toBeUndefined();
    });
  });

  describe("exportImportGraphs", () => {
    it("delegates the per-project pass to ProjectGraphsService", () => {
      const context = buildContext();

      service.exportImportGraphs(context);

      expect(
        projectGraphsService.exportFileImportsProjects,
      ).toHaveBeenCalledWith(context);
    });

    it("combines the per-project outcome with the workspace graph's entry and result", () => {
      vi.mocked(projectGraphsService.exportFileImportsProjects).mockReturnValue(
        {
          failures: [],
          results: [
            {
              isCurrent: true,
              projectName: "a",
              staleExports: [],
              stalePaths: [],
            },
          ],
        },
      );
      vi.mocked(
        workspaceGraphsService.exportFileImportsWorkspaceGraph,
      ).mockReturnValue({
        entry: {
          json: { edges: [], fileNames: [] },
          markdown: "```mermaid\n```",
        },
        result: {
          isCurrent: true,
          projectName: "workspace",
          staleExports: [],
          stalePaths: [],
        },
      });

      const outcome = service.exportImportGraphs(buildContext());

      expect(outcome).toStrictEqual({
        failures: [],
        results: [
          {
            isCurrent: true,
            projectName: "a",
            staleExports: [],
            stalePaths: [],
          },
          {
            isCurrent: true,
            projectName: "workspace",
            staleExports: [],
            stalePaths: [],
          },
        ],
        workspaceEntry: {
          json: { edges: [], fileNames: [] },
          markdown: "```mermaid\n```",
        },
      });
    });

    it("records a failure building the workspace graph without losing the project results", () => {
      vi.mocked(
        workspaceGraphsService.exportFileImportsWorkspaceGraph,
      ).mockImplementation(() => {
        throw new Error("failed to build workspace graph");
      });

      const outcome = service.exportImportGraphs(buildContext());

      expect(outcome.results).toStrictEqual([]);
      expect(outcome.failures).toStrictEqual([
        { error: "failed to build workspace graph", projectName: "workspace" },
      ]);
      expect(outcome.workspaceEntry).toBeUndefined();
    });
  });

  describe("exportNestjsGraphs", () => {
    it("delegates the per-project pass to ProjectGraphsService", async () => {
      const context = buildContext();

      await service.exportNestjsGraphs(context);

      expect(
        projectGraphsService.exportNestjsModulesProjects,
      ).toHaveBeenCalledWith(context);
    });

    it("combines the per-project outcome with the workspace graph's entry and result", async () => {
      vi.mocked(
        projectGraphsService.exportNestjsModulesProjects,
      ).mockResolvedValue({
        failures: [],
        results: [
          {
            isCurrent: true,
            projectName: "a",
            staleExports: [],
            stalePaths: [],
          },
        ],
      });
      vi.mocked(
        workspaceGraphsService.exportNestjsModulesWorkspaceGraph,
      ).mockResolvedValue({
        entry: {
          json: { edges: [], moduleNames: [] },
          markdown: "```mermaid\n```",
        },
        result: {
          isCurrent: true,
          projectName: "workspace",
          staleExports: [],
          stalePaths: [],
        },
      });

      const outcome = await service.exportNestjsGraphs(buildContext());

      expect(outcome).toStrictEqual({
        failures: [],
        results: [
          {
            isCurrent: true,
            projectName: "a",
            staleExports: [],
            stalePaths: [],
          },
          {
            isCurrent: true,
            projectName: "workspace",
            staleExports: [],
            stalePaths: [],
          },
        ],
        workspaceEntry: {
          json: { edges: [], moduleNames: [] },
          markdown: "```mermaid\n```",
        },
      });
    });

    it("records a failure building the workspace graph without losing the project results", async () => {
      vi.mocked(
        workspaceGraphsService.exportNestjsModulesWorkspaceGraph,
      ).mockRejectedValue(new Error("failed to boot container"));

      const outcome = await service.exportNestjsGraphs(buildContext());

      expect(outcome.results).toStrictEqual([]);
      expect(outcome.failures).toStrictEqual([
        { error: "failed to boot container", projectName: "workspace" },
      ]);
      expect(outcome.workspaceEntry).toBeUndefined();
    });
  });

  describe("exportPythonImportGraphs", () => {
    it("delegates to PythonImportsService with the given context", () => {
      const context = buildContext();
      const outcome: GraphRunOutcome = {
        failures: [],
        results: [
          {
            isCurrent: true,
            projectName: "affirmancy",
            staleExports: [],
            stalePaths: [],
          },
        ],
      };

      vi.mocked(pythonImportsService.exportGraphs).mockReturnValue(outcome);

      expect(service.exportPythonImportGraphs(context)).toBe(outcome);
      expect(pythonImportsService.exportGraphs).toHaveBeenCalledWith(context);
    });
  });

  describe("exportGraphs", () => {
    it("aggregates the results and failures from all four passes", async () => {
      vi.mocked(projectGraphsService.exportNxProjectsGraphs).mockReturnValue({
        failures: [{ error: "nx-boom", projectName: "a" }],
        results: [
          {
            isCurrent: true,
            projectName: "b",
            staleExports: [],
            stalePaths: [],
          },
        ],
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
      vi.mocked(projectGraphsService.exportFileImportsProjects).mockReturnValue(
        {
          failures: [{ error: "import-boom", projectName: "d" }],
          results: [],
        },
      );
      vi.mocked(pythonImportsService.exportGraphs).mockReturnValue({
        failures: [],
        results: [
          {
            isCurrent: true,
            projectName: "e",
            staleExports: [],
            stalePaths: [],
          },
        ],
      });

      const { outcome } = await service.exportGraphs(buildContext());

      expect(outcome).toStrictEqual({
        failures: [
          { error: "nx-boom", projectName: "a" },
          { error: "import-boom", projectName: "d" },
        ],
        results: [
          {
            isCurrent: true,
            projectName: "b",
            staleExports: [],
            stalePaths: [],
          },
          {
            isCurrent: false,
            projectName: "c",
            staleExports: [],
            stalePaths: ["c"],
          },
          {
            isCurrent: true,
            projectName: "e",
            staleExports: [],
            stalePaths: [],
          },
        ],
      });
    });

    it("collects each active type's whole-workspace entry into combinedGraphs, keyed by graph type", async () => {
      vi.mocked(workspaceGraphsService.exportNxWorkspaceGraph).mockReturnValue({
        entry: { json: { nx: true }, markdown: "nx-markdown" },
        result: undefined,
      });
      vi.mocked(
        workspaceGraphsService.exportFileImportsWorkspaceGraph,
      ).mockReturnValue({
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

      expect(projectGraphsService.exportNxProjectsGraphs).toHaveBeenCalledWith({
        context,
        neighborhoods: expect.anything() as Map<string, Neighborhood>,
      });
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
      expect(pythonImportsService.exportGraphs).not.toHaveBeenCalled();
    });
  });
});
