import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import {
  ConfigurationService,
  PythonService,
  TypescriptService,
} from "@codependix/input";
import {
  AnchorsService,
  DeliveryService,
  MermaidService,
} from "@codependix/output";
import { createMock } from "@golevelup/ts-vitest";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { createTemporaryDirectory } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ModuleGraphService } from "../../../../../module-graph/module-graph.service";
import { NeighborhoodService } from "../../../../../neighborhood/neighborhood.service";
import { NestjsProjectService } from "../../../../../nestjs-project/nestjs-project.service";
import { createBuiltGraphs } from "../../../measurement/measurement.constants";
import { MeasurementService } from "../../../measurement/measurement.service";
import { FileImportsWorkspaceGraphService } from "../../../measurement/modules/file-imports-workspace-graph/file-imports-workspace-graph.service";
import { NestjsModulesWorkspaceGraphService } from "../../../measurement/modules/nestjs-modules-workspace-graph/nestjs-modules-workspace-graph.service";
import { WorkspaceGraphService } from "../../../measurement/modules/workspace-graph/workspace-graph.service";
import {
  FILE_IMPORTS_GRAPH_TYPE,
  NESTJS_MODULES_GRAPH_TYPE,
  NX_PROJECTS_GRAPH_TYPE,
} from "../../graph-run.constants";

import { WorkspaceGraphsService } from "./workspace-graphs.service";

import type { GraphRunContext } from "../../../run-context/run-context.types";
import type { TypescriptProjectProgram } from "@codependix/input";

describe(WorkspaceGraphsService, () => {
  let service: WorkspaceGraphsService;
  let configurationService: ConfigurationService;
  let fileImportsWorkspaceGraphService: FileImportsWorkspaceGraphService;
  let mermaidService: MermaidService;
  let moduleGraphService: ModuleGraphService;
  let nestjsModulesWorkspaceGraphService: NestjsModulesWorkspaceGraphService;
  let nestjsProjectService: NestjsProjectService;
  let pythonService: PythonService;
  let typescriptService: TypescriptService;
  let workspaceGraphService: WorkspaceGraphService;
  let projectRoot: string;

  /** Builds a `GraphRunContext` a test can override selected fields of. */
  function buildContext(
    overrides: Partial<GraphRunContext> = {},
  ): GraphRunContext {
    const projects = overrides.projects ?? [
      { absoluteRoot: projectRoot, name: "codebase", tags: [] },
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
        description: "The graphs, by codependix.",
        exclude: [],
        include: ["**"],
        nestjsRootModules: {},
        nestjsSourceFolder: undefined,
        projectConfigurationPath: "codependix.config.ts",
        projectDetection: "contents",
        projectGraph: undefined,
        projectTsconfigPath: "configuration/tsconfig.json",
        selection: { dependencies: true, projects: [], tags: [] },
        workspace: {},
      },
      enabledGraphTypes: new Set([
        FILE_IMPORTS_GRAPH_TYPE,
        NESTJS_MODULES_GRAPH_TYPE,
        NX_PROJECTS_GRAPH_TYPE,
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

  beforeAll(async () => {
    configurationService = createMock<ConfigurationService>();
    fileImportsWorkspaceGraphService =
      createMock<FileImportsWorkspaceGraphService>();
    mermaidService = createMock<MermaidService>();
    moduleGraphService = createMock<ModuleGraphService>();
    nestjsModulesWorkspaceGraphService =
      createMock<NestjsModulesWorkspaceGraphService>();
    nestjsProjectService = createMock<NestjsProjectService>();
    pythonService = createMock<PythonService>();
    typescriptService = createMock<TypescriptService>();
    workspaceGraphService = createMock<WorkspaceGraphService>();

    ({ instance: service } = await buildTestingModule(WorkspaceGraphsService, {
      providers: [
        AnchorsService,
        DeliveryService,
        MeasurementService,
        NeighborhoodService,
        {
          provide: ConfigurationService,
          useValue: configurationService,
        },
        {
          provide: FileImportsWorkspaceGraphService,
          useValue: fileImportsWorkspaceGraphService,
        },
        { provide: MermaidService, useValue: mermaidService },
        { provide: ModuleGraphService, useValue: moduleGraphService },
        {
          provide: NestjsModulesWorkspaceGraphService,
          useValue: nestjsModulesWorkspaceGraphService,
        },
        { provide: NestjsProjectService, useValue: nestjsProjectService },
        { provide: PythonService, useValue: pythonService },
        { provide: TypescriptService, useValue: typescriptService },
        { provide: WorkspaceGraphService, useValue: workspaceGraphService },
      ],
    }));
  });

  beforeEach(() => {
    projectRoot = createTemporaryDirectory("workspace-graphs-service");

    vi.mocked(configurationService.hasCommandLineSelection).mockReturnValue(
      false,
    );
    vi.mocked(configurationService.isProjectExcluded).mockReturnValue(false);
    vi.mocked(typescriptService.discoverProjects).mockReturnValue([]);
    vi.mocked(typescriptService.buildProgram).mockReturnValue(
      createMock<TypescriptProjectProgram>(),
    );
    vi.mocked(pythonService.discoverProjects).mockReturnValue([]);
    vi.mocked(
      fileImportsWorkspaceGraphService.buildWorkspaceGraph,
    ).mockReturnValue({
      edges: [],
      fileNames: [],
    });
    vi.mocked(mermaidService.renderFileImportsWorkspaceGraph).mockReturnValue(
      "```mermaid\ngraph LR\n```",
    );
    vi.mocked(nestjsProjectService.discoverProjects).mockReturnValue([]);
    vi.mocked(nestjsProjectService.exploreProject).mockResolvedValue([]);
    vi.mocked(
      nestjsModulesWorkspaceGraphService.buildWorkspaceGraph,
    ).mockReturnValue({
      edges: [],
      moduleNames: [],
    });
    vi.mocked(mermaidService.renderNestjsModulesWorkspaceGraph).mockReturnValue(
      "```mermaid\ngraph LR\n```",
    );
    vi.mocked(workspaceGraphService.buildWorkspaceGraph).mockReturnValue({
      edges: [],
      projectNames: [],
    });
    vi.mocked(mermaidService.renderWorkspaceGraph).mockReturnValue(
      "```mermaid\ngraph LR\n```",
    );
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(WorkspaceGraphsService, {
      providers: [
        AnchorsService,
        DeliveryService,
        MeasurementService,
        NeighborhoodService,
        {
          provide: ConfigurationService,
          useValue: configurationService,
        },
        {
          provide: FileImportsWorkspaceGraphService,
          useValue: fileImportsWorkspaceGraphService,
        },
        { provide: MermaidService, useValue: mermaidService },
        { provide: ModuleGraphService, useValue: moduleGraphService },
        {
          provide: NestjsModulesWorkspaceGraphService,
          useValue: nestjsModulesWorkspaceGraphService,
        },
        { provide: NestjsProjectService, useValue: nestjsProjectService },
        { provide: PythonService, useValue: pythonService },
        { provide: TypescriptService, useValue: typescriptService },
        { provide: WorkspaceGraphService, useValue: workspaceGraphService },
      ],
    });

    expect(instance).toBeInstanceOf(WorkspaceGraphsService);
  });

  describe("exportFileImportsWorkspaceGraph", () => {
    it("leaves the entry and result undefined when the resolved target is none", async () => {
      vi.mocked(configurationService.resolveForWorkspace).mockReturnValue({
        json: undefined,
        markdown: undefined,
        target: "none",
      });

      await expect(
        service.exportFileImportsWorkspaceGraph(buildContext()),
      ).resolves.toStrictEqual({
        entry: undefined,
        result: undefined,
      });
    });

    it("builds the graph over the selected typescript and python projects only", async () => {
      vi.mocked(configurationService.resolveForWorkspace).mockReturnValue({
        json: { path: "codependix-workspace-file-imports.json" },
        markdown: undefined,
        target: "json",
      });

      const selected = [
        { absoluteRoot: projectRoot, name: "logger", tags: [] },
      ];

      await service.exportFileImportsWorkspaceGraph(
        buildContext({ selectedProjects: selected }),
      );

      expect(typescriptService.discoverProjects).toHaveBeenCalledWith(
        selected,
        "configuration/tsconfig.json",
      );
      expect(pythonService.discoverProjects).toHaveBeenCalledWith(
        selected,
        expect.objectContaining({ projectDetection: "contents" }),
      );
    });

    it("builds each discovered typescript and python project's own graph before combining them", async () => {
      vi.mocked(configurationService.resolveForWorkspace).mockReturnValue({
        json: { path: "codependix-workspace-file-imports.json" },
        markdown: undefined,
        target: "json",
      });
      vi.mocked(typescriptService.discoverProjects).mockReturnValue([
        {
          absoluteRoot: projectRoot,
          name: "logger",
          tsconfigPath: path.join(projectRoot, "tsconfig.json"),
        },
      ]);
      vi.mocked(pythonService.discoverProjects).mockReturnValue([
        { absoluteRoot: projectRoot, name: "affirmancy" },
      ]);

      await service.exportFileImportsWorkspaceGraph(buildContext());

      expect(typescriptService.buildProgram).toHaveBeenCalledWith({
        absoluteRoot: projectRoot,
        name: "logger",
        tsconfigPath: path.join(projectRoot, "tsconfig.json"),
      });
      expect(typescriptService.buildGraph).toHaveBeenCalledWith(
        expect.anything(),
      );
      expect(pythonService.buildGraph).toHaveBeenCalledWith({
        absoluteRoot: projectRoot,
        name: "affirmancy",
      });
    });

    it("introduces a new section with the configured description", async () => {
      vi.mocked(configurationService.resolveForWorkspace).mockReturnValue({
        json: undefined,
        markdown: { anchor: "files", path: "described.md" },
        target: "markdown",
      });

      await writeFile(path.join(projectRoot, "described.md"), "# Logger\n");

      await service.exportFileImportsWorkspaceGraph(buildContext());

      await expect(
        readFile(path.join(projectRoot, "described.md"), "utf8"),
      ).resolves.toContain("## 🕸️ Codependix\n\nThe graphs, by codependix.\n");
    });

    it("returns the graph's own data as a combined-output entry, even for a JSON-only target", async () => {
      vi.mocked(configurationService.resolveForWorkspace).mockReturnValue({
        json: { path: "codependix-workspace-file-imports.json" },
        markdown: undefined,
        target: "json",
      });
      vi.mocked(
        fileImportsWorkspaceGraphService.buildWorkspaceGraph,
      ).mockReturnValue({
        edges: [{ source: "logger/a.ts", target: "logger/b.ts" }],
        fileNames: ["logger/a.ts", "logger/b.ts"],
      });

      const { entry } =
        await service.exportFileImportsWorkspaceGraph(buildContext());

      expect(entry).toStrictEqual({
        json: {
          edges: [{ source: "logger/a.ts", target: "logger/b.ts" }],
          fileNames: ["logger/a.ts", "logger/b.ts"],
        },
        markdown: "```mermaid\ngraph LR\n```",
      });
    });

    it("writes the workspace graph's JSON export at the workspace root", async () => {
      vi.mocked(configurationService.resolveForWorkspace).mockReturnValue({
        json: { path: "codependix-workspace-file-imports.json" },
        markdown: undefined,
        target: "json",
      });
      vi.mocked(
        fileImportsWorkspaceGraphService.buildWorkspaceGraph,
      ).mockReturnValue({
        edges: [{ source: "logger/a.ts", target: "logger/b.ts" }],
        fileNames: ["logger/a.ts", "logger/b.ts"],
      });

      const { result } =
        await service.exportFileImportsWorkspaceGraph(buildContext());

      expect(result).toStrictEqual({
        isCurrent: true,
        projectName: "workspace",
        staleExports: [],
        stalePaths: [],
      });

      const written = JSON.parse(
        await readFile(
          path.join(projectRoot, "codependix-workspace-file-imports.json"),
          "utf8",
        ),
      ) as unknown;

      expect(written).toStrictEqual({
        edges: [{ source: "logger/a.ts", target: "logger/b.ts" }],
        fileNames: ["logger/a.ts", "logger/b.ts"],
      });
    });

    it("reports a missing JSON export as stale in check mode", async () => {
      vi.mocked(configurationService.resolveForWorkspace).mockReturnValue({
        json: { path: "codependix-workspace-file-imports.json" },
        markdown: undefined,
        target: "json",
      });

      const { result } = await service.exportFileImportsWorkspaceGraph(
        buildContext({ mode: "check" }),
      );

      expect(result).toStrictEqual({
        isCurrent: false,
        projectName: "workspace",
        staleExports: [
          {
            anchor: undefined,
            difference: "graph",
            path: "codependix-workspace-file-imports.json",
          },
        ],
        stalePaths: ["codependix-workspace-file-imports.json"],
      });
    });
  });

  describe("exportNestjsModulesWorkspaceGraph", () => {
    it("leaves the entry and result undefined when the resolved target is none", async () => {
      vi.mocked(configurationService.resolveForWorkspace).mockReturnValue({
        json: undefined,
        markdown: undefined,
        target: "none",
      });

      await expect(
        service.exportNestjsModulesWorkspaceGraph(buildContext()),
      ).resolves.toStrictEqual({
        entry: undefined,
        result: undefined,
      });
    });

    it("explores the selected nestjs projects only", async () => {
      vi.mocked(configurationService.resolveForWorkspace).mockReturnValue({
        json: { path: "codependix-workspace-nestjs-modules.json" },
        markdown: undefined,
        target: "json",
      });

      const selected = [
        { absoluteRoot: projectRoot, name: "codependix-cli", tags: [] },
      ];

      await service.exportNestjsModulesWorkspaceGraph(
        buildContext({ selectedProjects: selected }),
      );

      expect(nestjsProjectService.discoverProjects).toHaveBeenCalledWith(
        selected,
        expect.objectContaining({ projectDetection: "contents" }),
        expect.anything(),
      );
    });

    it("explores and builds each discovered nestjs project's own module graph before combining them", async () => {
      vi.mocked(configurationService.resolveForWorkspace).mockReturnValue({
        json: { path: "codependix-workspace-nestjs-modules.json" },
        markdown: undefined,
        target: "json",
      });
      vi.mocked(nestjsProjectService.discoverProjects).mockReturnValue([
        {
          absoluteRoot: projectRoot,
          name: "codependix-cli",
          rootModuleExport: undefined,
          rootModuleFile: undefined,
          sourceFolder: undefined,
          tsconfigPath: "/workspace/tsconfig.json",
        },
      ]);
      vi.mocked(nestjsProjectService.exploreProject).mockResolvedValue([]);

      await service.exportNestjsModulesWorkspaceGraph(buildContext());

      expect(nestjsProjectService.exploreProject).toHaveBeenCalledWith({
        absoluteRoot: projectRoot,
        name: "codependix-cli",
        rootModuleExport: undefined,
        rootModuleFile: undefined,
        sourceFolder: undefined,
        tsconfigPath: "/workspace/tsconfig.json",
      });
      expect(moduleGraphService.buildGraph).toHaveBeenCalledWith(
        [],
        "codependix-cli",
      );
    });

    it("returns the graph's own data as a combined-output entry, even for a JSON-only target", async () => {
      vi.mocked(configurationService.resolveForWorkspace).mockReturnValue({
        json: { path: "codependix-workspace-nestjs-modules.json" },
        markdown: undefined,
        target: "json",
      });
      vi.mocked(
        nestjsModulesWorkspaceGraphService.buildWorkspaceGraph,
      ).mockReturnValue({
        edges: [
          {
            source: "codependix-cli/MainModule",
            target: "codependix-cli/LoggerModule",
          },
        ],
        moduleNames: [
          "codependix-cli/LoggerModule",
          "codependix-cli/MainModule",
        ],
      });

      const { entry } =
        await service.exportNestjsModulesWorkspaceGraph(buildContext());

      expect(entry).toStrictEqual({
        json: {
          edges: [
            {
              source: "codependix-cli/MainModule",
              target: "codependix-cli/LoggerModule",
            },
          ],
          moduleNames: [
            "codependix-cli/LoggerModule",
            "codependix-cli/MainModule",
          ],
        },
        markdown: "```mermaid\ngraph LR\n```",
      });
    });

    it("writes the workspace graph's JSON export at the workspace root", async () => {
      vi.mocked(configurationService.resolveForWorkspace).mockReturnValue({
        json: { path: "codependix-workspace-nestjs-modules.json" },
        markdown: undefined,
        target: "json",
      });
      vi.mocked(
        nestjsModulesWorkspaceGraphService.buildWorkspaceGraph,
      ).mockReturnValue({
        edges: [
          {
            source: "codependix-cli/MainModule",
            target: "codependix-cli/LoggerModule",
          },
        ],
        moduleNames: [
          "codependix-cli/LoggerModule",
          "codependix-cli/MainModule",
        ],
      });

      const { result } =
        await service.exportNestjsModulesWorkspaceGraph(buildContext());

      expect(result).toStrictEqual({
        isCurrent: true,
        projectName: "workspace",
        staleExports: [],
        stalePaths: [],
      });

      const written = JSON.parse(
        await readFile(
          path.join(projectRoot, "codependix-workspace-nestjs-modules.json"),
          "utf8",
        ),
      ) as unknown;

      expect(written).toStrictEqual({
        edges: [
          {
            source: "codependix-cli/MainModule",
            target: "codependix-cli/LoggerModule",
          },
        ],
        moduleNames: [
          "codependix-cli/LoggerModule",
          "codependix-cli/MainModule",
        ],
      });
    });

    it("reports a missing JSON export as stale in check mode", async () => {
      vi.mocked(configurationService.resolveForWorkspace).mockReturnValue({
        json: { path: "codependix-workspace-nestjs-modules.json" },
        markdown: undefined,
        target: "json",
      });

      const { result } = await service.exportNestjsModulesWorkspaceGraph(
        buildContext({ mode: "check" }),
      );

      expect(result).toStrictEqual({
        isCurrent: false,
        projectName: "workspace",
        staleExports: [
          {
            anchor: undefined,
            difference: "graph",
            path: "codependix-workspace-nestjs-modules.json",
          },
        ],
        stalePaths: ["codependix-workspace-nestjs-modules.json"],
      });
    });
  });

  describe("exportNxWorkspaceGraph", () => {
    it("leaves the entry and result undefined when the resolved target is none", async () => {
      vi.mocked(configurationService.resolveForWorkspace).mockReturnValue({
        json: undefined,
        markdown: undefined,
        target: "none",
      });

      await expect(
        service.exportNxWorkspaceGraph(buildContext()),
      ).resolves.toStrictEqual({
        entry: undefined,
        result: undefined,
      });
    });

    it("draws the workspace graph over the selected projects only", async () => {
      vi.mocked(configurationService.resolveForWorkspace).mockReturnValue({
        json: { path: "codependix-workspace.json" },
        markdown: undefined,
        target: "json",
      });

      const selected = [
        { absoluteRoot: projectRoot, name: "logger", tags: [] },
      ];

      await service.exportNxWorkspaceGraph(
        buildContext({ selectedProjects: selected }),
      );

      expect(workspaceGraphService.buildWorkspaceGraph).toHaveBeenCalledWith(
        expect.anything(),
        selected,
      );
    });

    it("returns the graph's own data as a combined-output entry, even for a JSON-only target", async () => {
      vi.mocked(configurationService.resolveForWorkspace).mockReturnValue({
        json: { path: "codependix-workspace.json" },
        markdown: undefined,
        target: "json",
      });
      vi.mocked(workspaceGraphService.buildWorkspaceGraph).mockReturnValue({
        edges: [{ implicit: false, source: "lexico", target: "logger" }],
        projectNames: ["lexico", "logger"],
      });

      const { entry } = await service.exportNxWorkspaceGraph(buildContext());

      expect(entry).toStrictEqual({
        json: {
          edges: [{ implicit: false, source: "lexico", target: "logger" }],
          projectNames: ["lexico", "logger"],
        },
        markdown: "```mermaid\ngraph LR\n```",
      });
    });

    it("writes the workspace graph's JSON export at the workspace root", async () => {
      vi.mocked(configurationService.resolveForWorkspace).mockReturnValue({
        json: { path: "codependix-workspace.json" },
        markdown: undefined,
        target: "json",
      });
      vi.mocked(workspaceGraphService.buildWorkspaceGraph).mockReturnValue({
        edges: [{ implicit: false, source: "lexico", target: "logger" }],
        projectNames: ["lexico", "logger"],
      });

      const { result } = await service.exportNxWorkspaceGraph(buildContext());

      expect(result).toStrictEqual({
        isCurrent: true,
        projectName: "workspace",
        staleExports: [],
        stalePaths: [],
      });

      const written = JSON.parse(
        await readFile(
          path.join(projectRoot, "codependix-workspace.json"),
          "utf8",
        ),
      ) as unknown;

      expect(written).toStrictEqual({
        edges: [{ implicit: false, source: "lexico", target: "logger" }],
        projectNames: ["lexico", "logger"],
      });
    });

    it("keeps the graph to print but delivers nothing when projects were selected", async () => {
      vi.mocked(configurationService.resolveForWorkspace).mockReturnValue({
        json: { path: "workspace-graph.json" },
        markdown: undefined,
        target: "json",
      });
      vi.mocked(
        configurationService.hasCommandLineSelection,
      ).mockReturnValueOnce(true);
      const exportPath = path.join(projectRoot, "workspace-graph.json");
      await writeFile(exportPath, "untouched");

      const outcome = await service.exportNxWorkspaceGraph(buildContext());

      expect(outcome.entry).toBeDefined();
      expect(outcome.result).toBeUndefined();
      await expect(readFile(exportPath, "utf8")).resolves.toBe("untouched");
    });

    it("reports a missing JSON export as stale in check mode", async () => {
      vi.mocked(configurationService.resolveForWorkspace).mockReturnValue({
        json: { path: "codependix-workspace.json" },
        markdown: undefined,
        target: "json",
      });

      const { result } = await service.exportNxWorkspaceGraph(
        buildContext({ mode: "check" }),
      );

      expect(result).toStrictEqual({
        isCurrent: false,
        projectName: "workspace",
        staleExports: [
          {
            anchor: undefined,
            difference: "graph",
            path: "codependix-workspace.json",
          },
        ],
        stalePaths: ["codependix-workspace.json"],
      });
    });

    it("writes no subheading above the anchor, unlike the other two workspace graphs", async () => {
      vi.mocked(configurationService.resolveForWorkspace).mockReturnValue({
        json: undefined,
        markdown: { anchor: "codependix-workspace", path: "README.md" },
        target: "markdown",
      });

      const readmePath = path.join(projectRoot, "README.md");

      await writeFile(readmePath, "# Fixture\n", "utf8");

      await service.exportNxWorkspaceGraph(buildContext());

      const written = await readFile(readmePath, "utf8");

      expect(written).toContain("## 🕸️ Codependix");
      expect(written).not.toContain("### ");
    });
  });
});
