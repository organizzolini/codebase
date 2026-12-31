import { mkdir, readFile, writeFile } from "node:fs/promises";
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

import { ProjectGraphsService } from "./project-graphs.service";

import type { GraphRunContext } from "../../../run-context/run-context.types";
import type { TypescriptProjectProgram } from "@codependix/input";
import type {
  Neighborhood,
  NestjsModuleGraph,
  PythonImportGraph,
  TypescriptImportGraph,
} from "@codependix/interface";

const NEIGHBORHOOD: Neighborhood = {
  dependencies: ["logger"],
  dependents: [],
  edges: [{ implicit: false, source: "codependix-nx", target: "logger" }],
  projectName: "codependix-nx",
};

const MODULE_GRAPH: NestjsModuleGraph = {
  ambientModuleNames: [],
  edges: [{ source: "MainModule", target: "LoggerModule" }],
  isolatedModuleNames: [],
  nodes: [
    { declaringFile: "src/logger.module.ts", name: "LoggerModule" },
    { declaringFile: "src/main.module.ts", name: "MainModule" },
  ],
  projectName: "codependix-cli",
};

const PYTHON_IMPORT_GRAPH: PythonImportGraph = {
  edges: [{ source: "src/index.py", target: "src/helper.py" }],
  fileNames: ["src/helper.py", "src/index.py"],
  isolatedFileNames: [],
  projectName: "affirmancy",
};

const TYPESCRIPT_IMPORT_GRAPH: TypescriptImportGraph = {
  edges: [{ source: "src/index.ts", target: "src/helper.ts" }],
  fileNames: ["src/helper.ts", "src/index.ts"],
  isolatedFileNames: [],
  projectName: "codependix-imports",
};

describe(ProjectGraphsService, () => {
  let service: ProjectGraphsService;
  let configurationService: ConfigurationService;
  let moduleGraphService: ModuleGraphService;
  let mermaidService: MermaidService;
  let neighborhoodService: NeighborhoodService;
  let nestjsProjectService: NestjsProjectService;
  let pythonService: PythonService;
  let typescriptService: TypescriptService;
  let projectRoot: string;

  /**
   * Builds a `GraphRunContext` a test can override, with `selectedProjects` following `projects`.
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

  beforeAll(async () => {
    configurationService = createMock<ConfigurationService>();
    moduleGraphService = createMock<ModuleGraphService>();
    mermaidService = createMock<MermaidService>();
    neighborhoodService = createMock<NeighborhoodService>();
    nestjsProjectService = createMock<NestjsProjectService>();
    pythonService = createMock<PythonService>();
    typescriptService = createMock<TypescriptService>();

    ({ instance: service } = await buildTestingModule(ProjectGraphsService, {
      providers: [
        FileImportsWorkspaceGraphService,
        MeasurementService,
        NestjsModulesWorkspaceGraphService,
        WorkspaceGraphService,
        { provide: NeighborhoodService, useValue: neighborhoodService },
        { provide: PythonService, useValue: pythonService },
        AnchorsService,
        DeliveryService,
        {
          provide: ConfigurationService,
          useValue: configurationService,
        },
        { provide: MermaidService, useValue: mermaidService },
        { provide: ModuleGraphService, useValue: moduleGraphService },
        { provide: NestjsProjectService, useValue: nestjsProjectService },
        { provide: TypescriptService, useValue: typescriptService },
      ],
    }));
  });

  beforeEach(() => {
    projectRoot = createTemporaryDirectory("project-graphs-service");

    vi.mocked(neighborhoodService.buildNeighborhood).mockImplementation(
      (_graph, _projects, projectName) => ({ ...NEIGHBORHOOD, projectName }),
    );
    vi.mocked(mermaidService.renderNeighborhood).mockReturnValue(
      "```mermaid\ngraph LR\n```",
    );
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
    vi.mocked(moduleGraphService.buildGraph).mockReturnValue(MODULE_GRAPH);
    vi.mocked(mermaidService.renderModuleGraph).mockReturnValue(
      "```mermaid\nflowchart LR\n```",
    );
    vi.mocked(pythonService.discoverProjects).mockReturnValue([
      { absoluteRoot: projectRoot, name: "affirmancy" },
    ]);
    vi.mocked(pythonService.buildGraph).mockReturnValue(PYTHON_IMPORT_GRAPH);
    vi.mocked(typescriptService.discoverProjects).mockReturnValue([
      {
        absoluteRoot: projectRoot,
        name: "codependix-imports",
        tsconfigPath: path.join(projectRoot, "tsconfig.json"),
      },
    ]);
    vi.mocked(typescriptService.buildProgram).mockReturnValue(
      createMock<TypescriptProjectProgram>(),
    );
    vi.mocked(typescriptService.buildGraph).mockReturnValue(
      TYPESCRIPT_IMPORT_GRAPH,
    );
    vi.mocked(mermaidService.renderFileImports).mockReturnValue(
      "```mermaid\ngraph LR\n```",
    );
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ProjectGraphsService, {
      providers: [
        FileImportsWorkspaceGraphService,
        MeasurementService,
        NestjsModulesWorkspaceGraphService,
        WorkspaceGraphService,
        { provide: NeighborhoodService, useValue: neighborhoodService },
        { provide: PythonService, useValue: pythonService },
        AnchorsService,
        DeliveryService,
        {
          provide: ConfigurationService,
          useValue: configurationService,
        },
        { provide: MermaidService, useValue: mermaidService },
        { provide: ModuleGraphService, useValue: moduleGraphService },
        { provide: NestjsProjectService, useValue: nestjsProjectService },
        { provide: TypescriptService, useValue: typescriptService },
      ],
    });

    expect(instance).toBeInstanceOf(ProjectGraphsService);
  });

  describe("exportNxProjectsGraphs", () => {
    it("skips a project whose resolved target is none", async () => {
      vi.mocked(configurationService.resolveForProject).mockReturnValue({
        json: undefined,
        markdown: undefined,
        target: "none",
      });

      const outcome = await service.exportNxProjectsGraphs(buildContext());

      expect(outcome).toStrictEqual({ failures: [], results: [] });
    });

    it("writes a project's JSON export", async () => {
      vi.mocked(configurationService.resolveForProject).mockReturnValue({
        json: { path: "codependix-nx.json" },
        markdown: undefined,
        target: "json",
      });

      const outcome = await service.exportNxProjectsGraphs(buildContext());

      expect(outcome).toStrictEqual({
        failures: [],
        results: [
          {
            isCurrent: true,
            projectName: "codependix-nx",
            staleExports: [],
            stalePaths: [],
          },
        ],
      });

      const written = JSON.parse(
        await readFile(path.join(projectRoot, "codependix-nx.json"), "utf8"),
      ) as unknown;

      expect(written).toStrictEqual({
        dependencies: ["logger"],
        dependents: [],
        edges: [{ implicit: false, source: "codependix-nx", target: "logger" }],
        projectName: "codependix-nx",
      });
    });

    it("introduces a new section with the configured description", async () => {
      vi.mocked(configurationService.resolveForProject).mockReturnValue({
        json: undefined,
        markdown: { anchor: "nx", path: "described.md" },
        target: "markdown",
      });

      await writeFile(path.join(projectRoot, "described.md"), "# Logger\n");

      await service.exportNxProjectsGraphs(buildContext());

      await expect(
        readFile(path.join(projectRoot, "described.md"), "utf8"),
      ).resolves.toContain("## 🕸️ Codependix\n\nThe graphs, by codependix.\n");
    });

    it("reports a missing JSON export as stale in check mode", async () => {
      vi.mocked(configurationService.resolveForProject).mockReturnValue({
        json: { path: "codependix-nx.json" },
        markdown: undefined,
        target: "json",
      });

      const outcome = await service.exportNxProjectsGraphs(
        buildContext({ mode: "check" }),
      );

      expect(outcome).toStrictEqual({
        failures: [],
        results: [
          {
            isCurrent: false,
            projectName: "codependix-nx",
            staleExports: [
              {
                anchor: undefined,
                difference: "graph",
                path: "codependix-nx.json",
              },
            ],
            stalePaths: ["codependix-nx.json"],
          },
        ],
      });
    });

    it("splices a diagram into an existing anchor block", async () => {
      const readmePath = path.join(projectRoot, "README.md");

      await writeFile(
        readmePath,
        [
          "# codependix-nx",
          '<!-- codependix:start name="nx" -->',
          "stale",
          '<!-- codependix:end name="nx" -->',
        ].join("\n"),
        "utf8",
      );
      vi.mocked(configurationService.resolveForProject).mockReturnValue({
        json: undefined,
        markdown: { anchor: "nx", path: "README.md" },
        target: "markdown",
      });

      const outcome = await service.exportNxProjectsGraphs(buildContext());

      expect(outcome.results[0]?.isCurrent).toBe(true);

      const written = await readFile(readmePath, "utf8");

      expect(written).toContain("```mermaid\ngraph LR\n```");
      expect(written).not.toContain("stale");
    });

    it("records a project's failure as opposed to raising, and still processes the rest", async () => {
      const otherProjectRoot = path.join(projectRoot, "other-project");

      await mkdir(otherProjectRoot, { recursive: true });
      // No README.md is written for `codependix-nx`'s root here, on purpose:
      // writing creates an absent file, so only a check still fails on one.
      vi.mocked(configurationService.resolveForProject).mockImplementation(
        ({ projectName }) =>
          projectName === "codependix-nx"
            ? {
                json: undefined,
                markdown: { anchor: "nx", path: "README.md" },
                target: "markdown",
              }
            : {
                json: { path: "other-project.json" },
                markdown: undefined,
                target: "json",
              },
      );

      const outcome = await service.exportNxProjectsGraphs(
        buildContext({
          mode: "check",
          projects: [
            { absoluteRoot: projectRoot, name: "codependix-nx", tags: [] },
            { absoluteRoot: otherProjectRoot, name: "other-project", tags: [] },
          ],
        }),
      );

      expect(outcome.failures).toStrictEqual([
        {
          error: expect.stringContaining('Anchor "nx" not found') as string,
          projectName: "codependix-nx",
        },
      ]);
      expect(outcome.results).toStrictEqual([
        {
          isCurrent: false,
          projectName: "other-project",
          staleExports: [
            {
              anchor: undefined,
              difference: "graph",
              path: "other-project.json",
            },
          ],
          stalePaths: ["other-project.json"],
        },
      ]);
    });
  });

  describe("exportNestjsModulesProjects", () => {
    /** Builds a context whose one project is `codependix-cli`. */
    function buildNestjsContext(
      overrides: Partial<GraphRunContext> = {},
    ): GraphRunContext {
      return buildContext({
        projects: [
          { absoluteRoot: projectRoot, name: "codependix-cli", tags: [] },
        ],
        ...overrides,
      });
    }

    it("skips a project whose resolved target is none", async () => {
      vi.mocked(configurationService.resolveForProject).mockReturnValue({
        json: undefined,
        markdown: undefined,
        target: "none",
      });

      const outcome =
        await service.exportNestjsModulesProjects(buildNestjsContext());

      expect(outcome).toStrictEqual({ failures: [], results: [] });
    });

    it("explores only the discovered nestjs projects", async () => {
      vi.mocked(configurationService.resolveForProject).mockReturnValue({
        json: { path: "codependix-cli.json" },
        markdown: undefined,
        target: "json",
      });

      await service.exportNestjsModulesProjects(buildNestjsContext());

      expect(nestjsProjectService.exploreProject).toHaveBeenCalledWith({
        absoluteRoot: projectRoot,
        name: "codependix-cli",
        rootModuleExport: undefined,
        rootModuleFile: undefined,
        sourceFolder: undefined,
        tsconfigPath: "/workspace/tsconfig.json",
      });
    });

    it("writes a project's JSON export", async () => {
      vi.mocked(configurationService.resolveForProject).mockReturnValue({
        json: { path: "codependix-cli.json" },
        markdown: undefined,
        target: "json",
      });

      const outcome =
        await service.exportNestjsModulesProjects(buildNestjsContext());

      expect(outcome).toStrictEqual({
        failures: [],
        results: [
          {
            isCurrent: true,
            projectName: "codependix-cli",
            staleExports: [],
            stalePaths: [],
          },
        ],
      });

      const written = JSON.parse(
        await readFile(path.join(projectRoot, "codependix-cli.json"), "utf8"),
      ) as unknown;

      expect(written).toStrictEqual(MODULE_GRAPH);
    });

    it("reports a missing JSON export as stale in check mode", async () => {
      vi.mocked(configurationService.resolveForProject).mockReturnValue({
        json: { path: "codependix-cli.json" },
        markdown: undefined,
        target: "json",
      });

      const outcome = await service.exportNestjsModulesProjects(
        buildNestjsContext({ mode: "check" }),
      );

      expect(outcome).toStrictEqual({
        failures: [],
        results: [
          {
            isCurrent: false,
            projectName: "codependix-cli",
            staleExports: [
              {
                anchor: undefined,
                difference: "graph",
                path: "codependix-cli.json",
              },
            ],
            stalePaths: ["codependix-cli.json"],
          },
        ],
      });
    });

    it("splices a diagram into an existing anchor block", async () => {
      const readmePath = path.join(projectRoot, "README.md");

      await writeFile(
        readmePath,
        [
          "# codependix-cli",
          '<!-- codependix:start name="nestjs" -->',
          "stale",
          '<!-- codependix:end name="nestjs" -->',
        ].join("\n"),
        "utf8",
      );
      vi.mocked(configurationService.resolveForProject).mockReturnValue({
        json: undefined,
        markdown: { anchor: "nestjs", path: "README.md" },
        target: "markdown",
      });

      const outcome =
        await service.exportNestjsModulesProjects(buildNestjsContext());

      expect(outcome.results[0]?.isCurrent).toBe(true);

      const written = await readFile(readmePath, "utf8");

      expect(written).toContain("```mermaid\nflowchart LR\n```");
      expect(written).not.toContain("stale");
    });

    it("writes both a JSON and a markdown export for a both target", async () => {
      vi.mocked(configurationService.resolveForProject).mockReturnValue({
        json: { path: "codependix-cli.json" },
        markdown: { anchor: undefined, path: "module-graph.md" },
        target: "both",
      });

      await service.exportNestjsModulesProjects(buildNestjsContext());

      await expect(
        readFile(path.join(projectRoot, "codependix-cli.json"), "utf8"),
      ).resolves.toContain("codependix-cli");
      await expect(
        readFile(path.join(projectRoot, "module-graph.md"), "utf8"),
      ).resolves.toContain("mermaid");
    });

    it("records a project's failure without preventing other projects from being processed", async () => {
      const otherProjectRoot = path.join(projectRoot, "other-nestjs-project");

      await mkdir(otherProjectRoot, { recursive: true });
      vi.mocked(nestjsProjectService.discoverProjects).mockReturnValue([
        {
          absoluteRoot: projectRoot,
          name: "codependix-cli",
          rootModuleExport: undefined,
          rootModuleFile: undefined,
          sourceFolder: undefined,
          tsconfigPath: "/workspace/tsconfig.json",
        },
        {
          absoluteRoot: otherProjectRoot,
          name: "other-nestjs-project",
          rootModuleExport: undefined,
          rootModuleFile: undefined,
          sourceFolder: undefined,
          tsconfigPath: "/workspace/tsconfig.json",
        },
      ]);
      vi.mocked(nestjsProjectService.exploreProject).mockImplementation(
        async (project) =>
          project.name === "codependix-cli"
            ? Promise.reject(new Error("failed to boot container"))
            : Promise.resolve([]),
      );
      vi.mocked(configurationService.resolveForProject).mockReturnValue({
        json: { path: "graph.json" },
        markdown: undefined,
        target: "json",
      });

      const outcome = await service.exportNestjsModulesProjects(
        buildNestjsContext({
          projects: [
            { absoluteRoot: projectRoot, name: "codependix-cli", tags: [] },
            {
              absoluteRoot: otherProjectRoot,
              name: "other-nestjs-project",
              tags: [],
            },
          ],
        }),
      );

      expect(outcome.failures).toStrictEqual([
        {
          error: "failed to boot container",
          projectName: "codependix-cli",
        },
      ]);
      expect(outcome.results).toStrictEqual([
        {
          isCurrent: true,
          projectName: "other-nestjs-project",
          staleExports: [],
          stalePaths: [],
        },
      ]);
    });
  });

  describe("exportFileImportsProjects", () => {
    beforeEach(() => {
      vi.mocked(pythonService.discoverProjects).mockReturnValue([]);
    });

    /** Builds a context whose one project is `codependix-imports`. */
    function buildImportsContext(
      overrides: Partial<GraphRunContext> = {},
    ): GraphRunContext {
      return buildContext({
        projects: [
          { absoluteRoot: projectRoot, name: "codependix-imports", tags: [] },
        ],
        ...overrides,
      });
    }

    it("skips a project whose resolved target is none", async () => {
      vi.mocked(configurationService.resolveForProject).mockReturnValue({
        json: undefined,
        markdown: undefined,
        target: "none",
      });

      const outcome = await service.exportFileImportsProjects(
        buildImportsContext(),
      );

      expect(outcome).toStrictEqual({ failures: [], results: [] });
    });

    it("builds a program only for the discovered typescript projects", async () => {
      vi.mocked(configurationService.resolveForProject).mockReturnValue({
        json: { path: "codependix-imports.json" },
        markdown: undefined,
        target: "json",
      });

      await service.exportFileImportsProjects(buildImportsContext());

      expect(typescriptService.discoverProjects).toHaveBeenCalledWith(
        expect.anything(),
        "configuration/tsconfig.json",
      );
      expect(typescriptService.buildProgram).toHaveBeenCalledWith({
        absoluteRoot: projectRoot,
        name: "codependix-imports",
        tsconfigPath: path.join(projectRoot, "tsconfig.json"),
      });
    });

    it("writes a project's JSON export", async () => {
      vi.mocked(configurationService.resolveForProject).mockReturnValue({
        json: { path: "codependix-imports.json" },
        markdown: undefined,
        target: "json",
      });

      const outcome = await service.exportFileImportsProjects(
        buildImportsContext(),
      );

      expect(outcome).toStrictEqual({
        failures: [],
        results: [
          {
            isCurrent: true,
            projectName: "codependix-imports",
            staleExports: [],
            stalePaths: [],
          },
        ],
      });

      const written = JSON.parse(
        await readFile(
          path.join(projectRoot, "codependix-imports.json"),
          "utf8",
        ),
      ) as unknown;

      expect(written).toStrictEqual(TYPESCRIPT_IMPORT_GRAPH);
    });

    it("reports a missing JSON export as stale in check mode", async () => {
      vi.mocked(configurationService.resolveForProject).mockReturnValue({
        json: { path: "codependix-imports.json" },
        markdown: undefined,
        target: "json",
      });

      const outcome = await service.exportFileImportsProjects(
        buildImportsContext({ mode: "check" }),
      );

      expect(outcome).toStrictEqual({
        failures: [],
        results: [
          {
            isCurrent: false,
            projectName: "codependix-imports",
            staleExports: [
              {
                anchor: undefined,
                difference: "graph",
                path: "codependix-imports.json",
              },
            ],
            stalePaths: ["codependix-imports.json"],
          },
        ],
      });
    });

    it("splices a diagram into an existing anchor block", async () => {
      const readmePath = path.join(projectRoot, "README.md");

      await writeFile(
        readmePath,
        [
          "# codependix-imports",
          '<!-- codependix:start name="imports" -->',
          "stale",
          '<!-- codependix:end name="imports" -->',
        ].join("\n"),
        "utf8",
      );
      vi.mocked(configurationService.resolveForProject).mockReturnValue({
        json: undefined,
        markdown: { anchor: "imports", path: "README.md" },
        target: "markdown",
      });

      const outcome = await service.exportFileImportsProjects(
        buildImportsContext(),
      );

      expect(outcome.results[0]?.isCurrent).toBe(true);

      const written = await readFile(readmePath, "utf8");

      expect(written).toContain("```mermaid\ngraph LR\n```");
      expect(written).not.toContain("stale");
    });

    it("writes both a JSON and a markdown export for a both target", async () => {
      vi.mocked(configurationService.resolveForProject).mockReturnValue({
        json: { path: "codependix-imports.json" },
        markdown: { anchor: undefined, path: "import-graph.md" },
        target: "both",
      });

      await service.exportFileImportsProjects(buildImportsContext());

      await expect(
        readFile(path.join(projectRoot, "codependix-imports.json"), "utf8"),
      ).resolves.toContain("codependix-imports");
      await expect(
        readFile(path.join(projectRoot, "import-graph.md"), "utf8"),
      ).resolves.toContain("mermaid");
    });

    it("records a project's failure without preventing other projects from being processed", async () => {
      const otherProjectRoot = path.join(projectRoot, "other-imports-project");

      await mkdir(otherProjectRoot, { recursive: true });
      vi.mocked(typescriptService.discoverProjects).mockReturnValue([
        {
          absoluteRoot: projectRoot,
          name: "codependix-imports",
          tsconfigPath: path.join(projectRoot, "tsconfig.json"),
        },
        {
          absoluteRoot: otherProjectRoot,
          name: "other-imports-project",
          tsconfigPath: path.join(otherProjectRoot, "tsconfig.json"),
        },
      ]);
      vi.mocked(typescriptService.buildProgram).mockImplementation(
        (project) => {
          if (project.name === "codependix-imports") {
            throw new Error("failed to build program");
          }

          return createMock<TypescriptProjectProgram>();
        },
      );
      vi.mocked(configurationService.resolveForProject).mockReturnValue({
        json: { path: "graph.json" },
        markdown: undefined,
        target: "json",
      });

      const outcome = await service.exportFileImportsProjects(
        buildImportsContext({
          projects: [
            { absoluteRoot: projectRoot, name: "codependix-imports", tags: [] },
            {
              absoluteRoot: otherProjectRoot,
              name: "other-imports-project",
              tags: [],
            },
          ],
        }),
      );

      expect(outcome.failures).toStrictEqual([
        {
          error: "failed to build program",
          projectName: "codependix-imports",
        },
      ]);
      expect(outcome.results).toStrictEqual([
        {
          isCurrent: true,
          projectName: "other-imports-project",
          staleExports: [],
          stalePaths: [],
        },
      ]);
    });

    it("records a non-Error rejection as its string form", async () => {
      const nonErrorFailure: unknown = "boom";

      vi.mocked(typescriptService.buildProgram).mockImplementation(() => {
        throw nonErrorFailure;
      });
      vi.mocked(configurationService.resolveForProject).mockReturnValue({
        json: { path: "codependix-imports.json" },
        markdown: undefined,
        target: "json",
      });

      const outcome = await service.exportFileImportsProjects(
        buildImportsContext(),
      );

      expect(outcome.failures).toStrictEqual([
        { error: "boom", projectName: "codependix-imports" },
      ]);
    });
  });

  describe("exportFileImportsProjects of a Python project", () => {
    beforeEach(() => {
      vi.mocked(typescriptService.discoverProjects).mockReturnValue([]);
    });

    it("exports both languages of a project at once, so neither overwrites the other", async () => {
      vi.mocked(typescriptService.discoverProjects).mockReturnValue([
        {
          absoluteRoot: projectRoot,
          name: "affirmancy",
          tsconfigPath: path.join(projectRoot, "tsconfig.json"),
        },
      ]);
      vi.mocked(configurationService.resolveForProject).mockReturnValue({
        json: { path: "affirmancy.json" },
        markdown: undefined,
        target: "json",
      });

      const outcome =
        await service.exportFileImportsProjects(buildPythonContext());

      expect(outcome.results).toHaveLength(1);
      expect(
        JSON.parse(
          await readFile(path.join(projectRoot, "affirmancy.json"), "utf8"),
        ),
      ).toStrictEqual({
        python: PYTHON_IMPORT_GRAPH,
        typescript: TYPESCRIPT_IMPORT_GRAPH,
      });
    });

    /** Builds a context whose one project is `affirmancy`. */
    function buildPythonContext(
      overrides: Partial<GraphRunContext> = {},
    ): GraphRunContext {
      return buildContext({
        projects: [{ absoluteRoot: projectRoot, name: "affirmancy", tags: [] }],
        ...overrides,
      });
    }

    it("skips a project whose resolved target is none", async () => {
      vi.mocked(configurationService.resolveForProject).mockReturnValue({
        json: undefined,
        markdown: undefined,
        target: "none",
      });

      const outcome =
        await service.exportFileImportsProjects(buildPythonContext());

      expect(outcome).toStrictEqual({ failures: [], results: [] });
    });

    it("builds a graph only for the discovered python projects", async () => {
      vi.mocked(configurationService.resolveForProject).mockReturnValue({
        json: { path: "affirmancy.json" },
        markdown: undefined,
        target: "json",
      });

      await service.exportFileImportsProjects(buildPythonContext());

      expect(pythonService.buildGraph).toHaveBeenCalledWith({
        absoluteRoot: projectRoot,
        name: "affirmancy",
      });
    });

    it("writes a project's JSON export", async () => {
      vi.mocked(configurationService.resolveForProject).mockReturnValue({
        json: { path: "affirmancy.json" },
        markdown: undefined,
        target: "json",
      });

      const outcome =
        await service.exportFileImportsProjects(buildPythonContext());

      expect(outcome).toStrictEqual({
        failures: [],
        results: [
          {
            isCurrent: true,
            projectName: "affirmancy",
            staleExports: [],
            stalePaths: [],
          },
        ],
      });

      const written = JSON.parse(
        await readFile(path.join(projectRoot, "affirmancy.json"), "utf8"),
      ) as unknown;

      expect(written).toStrictEqual(PYTHON_IMPORT_GRAPH);
    });

    it("reports a missing JSON export as stale in check mode", async () => {
      vi.mocked(configurationService.resolveForProject).mockReturnValue({
        json: { path: "affirmancy.json" },
        markdown: undefined,
        target: "json",
      });

      const outcome = await service.exportFileImportsProjects(
        buildPythonContext({ mode: "check" }),
      );

      expect(outcome).toStrictEqual({
        failures: [],
        results: [
          {
            isCurrent: false,
            projectName: "affirmancy",
            staleExports: [
              {
                anchor: undefined,
                difference: "graph",
                path: "affirmancy.json",
              },
            ],
            stalePaths: ["affirmancy.json"],
          },
        ],
      });
    });

    it("splices a diagram into an existing anchor block", async () => {
      const readmePath = path.join(projectRoot, "README.md");

      await writeFile(
        readmePath,
        [
          "# affirmancy",
          '<!-- codependix:start name="python-imports" -->',
          "stale",
          '<!-- codependix:end name="python-imports" -->',
        ].join("\n"),
        "utf8",
      );
      vi.mocked(configurationService.resolveForProject).mockReturnValue({
        json: undefined,
        markdown: { anchor: "python-imports", path: "README.md" },
        target: "markdown",
      });

      const outcome =
        await service.exportFileImportsProjects(buildPythonContext());

      expect(outcome.results[0]?.isCurrent).toBe(true);

      const written = await readFile(readmePath, "utf8");

      expect(written).toContain("```mermaid\ngraph LR\n```");
      expect(written).not.toContain("stale");
    });

    it("records a non-Error rejection as its string form", async () => {
      const nonErrorFailure: unknown = "boom";

      vi.mocked(pythonService.buildGraph).mockImplementation(() => {
        throw nonErrorFailure;
      });
      vi.mocked(configurationService.resolveForProject).mockReturnValue({
        json: { path: "affirmancy.json" },
        markdown: undefined,
        target: "json",
      });

      const outcome =
        await service.exportFileImportsProjects(buildPythonContext());

      expect(outcome.failures).toStrictEqual([
        { error: "boom", projectName: "affirmancy" },
      ]);
    });

    it("records a project's failure without preventing other projects from being processed", async () => {
      const otherProjectRoot = path.join(projectRoot, "other-python-project");

      await mkdir(otherProjectRoot, { recursive: true });
      vi.mocked(pythonService.discoverProjects).mockReturnValue([
        { absoluteRoot: projectRoot, name: "affirmancy" },
        { absoluteRoot: otherProjectRoot, name: "other-python-project" },
      ]);
      vi.mocked(pythonService.buildGraph).mockImplementation((project) => {
        if (project.name === "affirmancy") {
          throw new Error("failed to build graph");
        }

        return { ...PYTHON_IMPORT_GRAPH, projectName: project.name };
      });
      vi.mocked(configurationService.resolveForProject).mockReturnValue({
        json: { path: "graph.json" },
        markdown: undefined,
        target: "json",
      });

      const outcome = await service.exportFileImportsProjects(
        buildPythonContext({
          projects: [
            { absoluteRoot: projectRoot, name: "affirmancy", tags: [] },
            {
              absoluteRoot: otherProjectRoot,
              name: "other-python-project",
              tags: [],
            },
          ],
        }),
      );

      expect(outcome.failures).toStrictEqual([
        { error: "failed to build graph", projectName: "affirmancy" },
      ]);
      expect(outcome.results).toStrictEqual([
        {
          isCurrent: true,
          projectName: "other-python-project",
          staleExports: [],
          stalePaths: [],
        },
      ]);
    });
  });
});
