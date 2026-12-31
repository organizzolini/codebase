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

import { buildGraphRunContext } from "../../../../../../../testing/graph-run-context";
import { ModuleGraphService } from "../../../../../module-graph/module-graph.service";
import { NeighborhoodService } from "../../../../../neighborhood/neighborhood.service";
import { NestjsProjectService } from "../../../../../nestjs-project/nestjs-project.service";
import { MeasurementService } from "../../../measurement/measurement.service";
import { FileImportsWorkspaceGraphService } from "../../../measurement/modules/file-imports-workspace-graph/file-imports-workspace-graph.service";
import { NestjsModulesWorkspaceGraphService } from "../../../measurement/modules/nestjs-modules-workspace-graph/nestjs-modules-workspace-graph.service";
import { WorkspaceGraphService } from "../../../measurement/modules/workspace-graph/workspace-graph.service";

import { WorkspaceGraphsService } from "./workspace-graphs.service";

import type { GraphRunContext } from "../../../run-context/run-context.types";
import type { TestingModuleOptions } from "@codebase/testing/nestjs";
import type { TypescriptProjectProgram } from "@codependix/input";
import type {
  FileImportsWorkspaceGraph,
  NestjsModulesWorkspaceGraph,
  WorkspaceGraph,
} from "@codependix/interface";

const FILE_IMPORTS_GRAPH: FileImportsWorkspaceGraph = {
  edges: [{ source: "logger/a.ts", target: "logger/b.ts" }],
  fileNames: ["logger/a.ts", "logger/b.ts"],
};

const NESTJS_MODULES_GRAPH: NestjsModulesWorkspaceGraph = {
  edges: [
    {
      source: "codependix-cli/MainModule",
      target: "codependix-cli/LoggerModule",
    },
  ],
  moduleNames: ["codependix-cli/LoggerModule", "codependix-cli/MainModule"],
};

const NX_PROJECTS_GRAPH: WorkspaceGraph = {
  edges: [{ implicit: false, source: "lexico", target: "logger" }],
  projectNames: ["lexico", "logger"],
};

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
  let moduleOptions: TestingModuleOptions;
  let projectRoot: string;

  /** Builds a run rooted at this test's own directory. */
  function buildContext(
    overrides: Partial<GraphRunContext> = {},
  ): GraphRunContext {
    return buildGraphRunContext(projectRoot, overrides);
  }

  /** Points the graph at a JSON export. */
  function resolveToJson(exportPath: string): void {
    vi.mocked(configurationService.resolveForWorkspace).mockReturnValue({
      json: { path: exportPath },
      markdown: undefined,
      target: "json",
    });
  }

  /** Points the graph at an anchor in a markdown file. */
  function resolveToMarkdown(markdown: { anchor: string; path: string }): void {
    vi.mocked(configurationService.resolveForWorkspace).mockReturnValue({
      json: undefined,
      markdown,
      target: "markdown",
    });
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

    moduleOptions = {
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
    };

    ({ instance: service } = await buildTestingModule(
      WorkspaceGraphsService,
      moduleOptions,
    ));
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
    const { instance } = await buildTestingModule(
      WorkspaceGraphsService,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(WorkspaceGraphsService);
  });

  describe.each([
    {
      graph: FILE_IMPORTS_GRAPH,
      measureGraph: () => {
        vi.mocked(
          fileImportsWorkspaceGraphService.buildWorkspaceGraph,
        ).mockReturnValue(FILE_IMPORTS_GRAPH);
      },
      method: "exportFileImportsWorkspaceGraph",
    },
    {
      graph: NESTJS_MODULES_GRAPH,
      measureGraph: () => {
        vi.mocked(
          nestjsModulesWorkspaceGraphService.buildWorkspaceGraph,
        ).mockReturnValue(NESTJS_MODULES_GRAPH);
      },
      method: "exportNestjsModulesWorkspaceGraph",
    },
    {
      graph: NX_PROJECTS_GRAPH,
      measureGraph: () => {
        vi.mocked(workspaceGraphService.buildWorkspaceGraph).mockReturnValue(
          NX_PROJECTS_GRAPH,
        );
      },
      method: "exportNxWorkspaceGraph",
    },
  ] as const)("$method", ({ graph, measureGraph, method }) => {
    beforeEach(() => {
      measureGraph();
    });

    it("leaves the entry and result undefined when the resolved target is none", async () => {
      vi.mocked(configurationService.resolveForWorkspace).mockReturnValue({
        json: undefined,
        markdown: undefined,
        target: "none",
      });

      await expect(service[method](buildContext())).resolves.toStrictEqual({
        entry: undefined,
        result: undefined,
      });
    });

    it("returns the graph's own data as a combined-output entry, even for a JSON-only target", async () => {
      resolveToJson("workspace-graph.json");

      const { entry } = await service[method](buildContext());

      expect(entry).toStrictEqual({
        json: graph,
        markdown: "```mermaid\ngraph LR\n```",
      });
    });

    it("writes the workspace graph's JSON export at the workspace root", async () => {
      resolveToJson("workspace-graph.json");

      const { result } = await service[method](buildContext());

      expect(result).toStrictEqual({
        isCurrent: true,
        projectName: "workspace",
        staleExports: [],
        stalePaths: [],
      });

      const written = JSON.parse(
        await readFile(path.join(projectRoot, "workspace-graph.json"), "utf8"),
      ) as unknown;

      expect(written).toStrictEqual(graph);
    });

    it("reports a missing JSON export as stale in check mode", async () => {
      resolveToJson("workspace-graph.json");

      const { result } = await service[method](buildContext({ mode: "check" }));

      expect(result).toStrictEqual({
        isCurrent: false,
        projectName: "workspace",
        staleExports: [
          {
            anchor: undefined,
            difference: "graph",
            path: "workspace-graph.json",
          },
        ],
        stalePaths: ["workspace-graph.json"],
      });
    });
  });

  describe("exportFileImportsWorkspaceGraph", () => {
    it("builds the graph over the selected typescript and python projects only", async () => {
      resolveToJson("codependix-workspace-file-imports.json");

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
      resolveToJson("codependix-workspace-file-imports.json");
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
      resolveToMarkdown({ anchor: "files", path: "described.md" });

      await writeFile(path.join(projectRoot, "described.md"), "# Logger\n");

      await service.exportFileImportsWorkspaceGraph(buildContext());

      await expect(
        readFile(path.join(projectRoot, "described.md"), "utf8"),
      ).resolves.toContain("## 🕸️ Codependix\n\nThe graphs, by codependix.\n");
    });
  });

  describe("exportNestjsModulesWorkspaceGraph", () => {
    it("explores the selected nestjs projects only", async () => {
      resolveToJson("codependix-workspace-nestjs-modules.json");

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
      resolveToJson("codependix-workspace-nestjs-modules.json");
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
  });

  describe("exportNxWorkspaceGraph", () => {
    it("draws the workspace graph over the selected projects only", async () => {
      resolveToJson("codependix-workspace.json");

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

    it("keeps the graph to print but delivers nothing when projects were selected", async () => {
      resolveToJson("workspace-graph.json");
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

    it("writes no subheading above the anchor, unlike the other two workspace graphs", async () => {
      resolveToMarkdown({ anchor: "codependix-workspace", path: "README.md" });

      const readmePath = path.join(projectRoot, "README.md");

      await writeFile(readmePath, "# Fixture\n", "utf8");

      await service.exportNxWorkspaceGraph(buildContext());

      const written = await readFile(readmePath, "utf8");

      expect(written).toContain("## 🕸️ Codependix");
      expect(written).not.toContain("### ");
    });
  });
});
