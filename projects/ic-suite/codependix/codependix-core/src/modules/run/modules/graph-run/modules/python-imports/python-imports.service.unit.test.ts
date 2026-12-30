import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import { ConfigurationService } from "@codependix/input";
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
import { PythonService } from "../../../../../python/python.service";
import { TypescriptService } from "../../../../../typescript/typescript.service";
import { WorkspaceGraphService } from "../../../../../workspace-graph/workspace-graph.service";
import { createBuiltGraphs } from "../../../measurement/measurement.constants";
import { MeasurementService } from "../../../measurement/measurement.service";
import { FileImportsWorkspaceGraphService } from "../../../measurement/modules/file-imports-workspace-graph/file-imports-workspace-graph.service";
import { NestjsModulesWorkspaceGraphService } from "../../../measurement/modules/nestjs-modules-workspace-graph/nestjs-modules-workspace-graph.service";

import { PythonImportsService } from "./python-imports.service";

import type { GraphRunContext } from "../../../run-context/run-context.types";
import type { PythonImportGraph } from "@codependix/interface";

const PYTHON_IMPORT_GRAPH: PythonImportGraph = {
  edges: [{ source: "src/index.py", target: "src/helper.py" }],
  fileNames: ["src/helper.py", "src/index.py"],
  isolatedFileNames: [],
  projectName: "affirmancy",
};

describe(PythonImportsService, () => {
  let service: PythonImportsService;
  let configurationService: ConfigurationService;
  let mermaidService: MermaidService;
  let pythonService: PythonService;
  let projectRoot: string;

  /** Builds a `GraphRunContext` whose one project is `affirmancy`. */
  function buildContext(
    overrides: Partial<GraphRunContext> = {},
  ): GraphRunContext {
    const projects = overrides.projects ?? [
      { absoluteRoot: projectRoot, name: "affirmancy", tags: [] },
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

  beforeAll(async () => {
    configurationService = createMock<ConfigurationService>();
    mermaidService = createMock<MermaidService>();
    pythonService = createMock<PythonService>();

    ({ instance: service } = await buildTestingModule(PythonImportsService, {
      providers: [
        FileImportsWorkspaceGraphService,
        MeasurementService,
        NeighborhoodService,
        NestjsModulesWorkspaceGraphService,
        WorkspaceGraphService,
        {
          provide: ModuleGraphService,
          useValue: createMock<ModuleGraphService>(),
        },
        {
          provide: NestjsProjectService,
          useValue: createMock<NestjsProjectService>(),
        },
        {
          provide: TypescriptService,
          useValue: createMock<TypescriptService>(),
        },
        AnchorsService,
        DeliveryService,
        {
          provide: ConfigurationService,
          useValue: configurationService,
        },
        { provide: MermaidService, useValue: mermaidService },
        { provide: PythonService, useValue: pythonService },
      ],
    }));
  });

  beforeEach(() => {
    projectRoot = createTemporaryDirectory("python-imports-service");

    vi.mocked(pythonService.discoverProjects).mockReturnValue([
      { absoluteRoot: projectRoot, name: "affirmancy" },
    ]);
    vi.mocked(pythonService.buildGraph).mockReturnValue(PYTHON_IMPORT_GRAPH);
    vi.mocked(mermaidService.renderPythonImportGraph).mockReturnValue(
      "```mermaid\ngraph LR\n```",
    );
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(PythonImportsService, {
      providers: [
        FileImportsWorkspaceGraphService,
        MeasurementService,
        NeighborhoodService,
        NestjsModulesWorkspaceGraphService,
        WorkspaceGraphService,
        {
          provide: ModuleGraphService,
          useValue: createMock<ModuleGraphService>(),
        },
        {
          provide: NestjsProjectService,
          useValue: createMock<NestjsProjectService>(),
        },
        {
          provide: TypescriptService,
          useValue: createMock<TypescriptService>(),
        },
        AnchorsService,
        DeliveryService,
        {
          provide: ConfigurationService,
          useValue: configurationService,
        },
        { provide: MermaidService, useValue: mermaidService },
        { provide: PythonService, useValue: pythonService },
      ],
    });

    expect(instance).toBeInstanceOf(PythonImportsService);
  });

  it("skips a project whose resolved target is none", () => {
    vi.mocked(configurationService.resolveForProject).mockReturnValue({
      json: undefined,
      markdown: undefined,
      target: "none",
    });

    const outcome = service.exportGraphs(buildContext());

    expect(outcome).toStrictEqual({ failures: [], results: [] });
  });

  it("builds a graph only for the discovered python projects", () => {
    vi.mocked(configurationService.resolveForProject).mockReturnValue({
      json: { path: "affirmancy.json" },
      markdown: undefined,
      target: "json",
    });

    service.exportGraphs(buildContext());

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

    const outcome = service.exportGraphs(buildContext());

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

  it("reports a missing JSON export as stale in check mode", () => {
    vi.mocked(configurationService.resolveForProject).mockReturnValue({
      json: { path: "affirmancy.json" },
      markdown: undefined,
      target: "json",
    });

    const outcome = service.exportGraphs(buildContext({ mode: "check" }));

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

    const outcome = service.exportGraphs(buildContext());

    expect(outcome.results[0]?.isCurrent).toBe(true);

    const written = await readFile(readmePath, "utf8");

    expect(written).toContain("```mermaid\ngraph LR\n```");
    expect(written).not.toContain("stale");
  });

  it("records a non-Error rejection as its string form", () => {
    const nonErrorFailure: unknown = "boom";

    vi.mocked(pythonService.buildGraph).mockImplementation(() => {
      throw nonErrorFailure;
    });
    vi.mocked(configurationService.resolveForProject).mockReturnValue({
      json: { path: "affirmancy.json" },
      markdown: undefined,
      target: "json",
    });

    const outcome = service.exportGraphs(buildContext());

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

    const outcome = service.exportGraphs(
      buildContext({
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
