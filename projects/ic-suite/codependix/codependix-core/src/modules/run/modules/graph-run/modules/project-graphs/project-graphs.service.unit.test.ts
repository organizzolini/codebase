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

import { buildGraphRunContext } from "../../../../../../../testing/graph-run-context";
import { ModuleGraphService } from "../../../../../module-graph/module-graph.service";
import { NeighborhoodService } from "../../../../../neighborhood/neighborhood.service";
import { NestjsProjectService } from "../../../../../nestjs-project/nestjs-project.service";
import { MeasurementService } from "../../../measurement/measurement.service";
import { FileImportsWorkspaceGraphService } from "../../../measurement/modules/file-imports-workspace-graph/file-imports-workspace-graph.service";
import { NestjsModulesWorkspaceGraphService } from "../../../measurement/modules/nestjs-modules-workspace-graph/nestjs-modules-workspace-graph.service";
import { WorkspaceGraphService } from "../../../measurement/modules/workspace-graph/workspace-graph.service";

import { ProjectGraphsService } from "./project-graphs.service";

import type { NxProject } from "../../../../../neighborhood/neighborhood.types";
import type { GraphRunContext } from "../../../run-context/run-context.types";
import type { TestingModuleOptions } from "@codebase/testing/nestjs";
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

/** Throws the error for the failing project, and answers for every other one. */
function failOrReturn<Value>(
  fails: boolean,
  error: unknown,
  value: Value,
): Value {
  if (fails) {
    throw error;
  }

  return value;
}

describe(ProjectGraphsService, () => {
  let service: ProjectGraphsService;
  let configurationService: ConfigurationService;
  let moduleGraphService: ModuleGraphService;
  let mermaidService: MermaidService;
  let neighborhoodService: NeighborhoodService;
  let nestjsProjectService: NestjsProjectService;
  let pythonService: PythonService;
  let typescriptService: TypescriptService;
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
    vi.mocked(configurationService.resolveForProject).mockReturnValue({
      json: { path: exportPath },
      markdown: undefined,
      target: "json",
    });
  }

  /** Points the graph at an anchor in a markdown file. */
  function resolveToMarkdown(markdown: { anchor: string; path: string }): void {
    vi.mocked(configurationService.resolveForProject).mockReturnValue({
      json: undefined,
      markdown,
      target: "markdown",
    });
  }

  beforeAll(async () => {
    configurationService = createMock<ConfigurationService>();
    moduleGraphService = createMock<ModuleGraphService>();
    mermaidService = createMock<MermaidService>();
    neighborhoodService = createMock<NeighborhoodService>();
    nestjsProjectService = createMock<NestjsProjectService>();
    pythonService = createMock<PythonService>();
    typescriptService = createMock<TypescriptService>();

    moduleOptions = {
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
    };

    ({ instance: service } = await buildTestingModule(
      ProjectGraphsService,
      moduleOptions,
    ));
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
    const { instance } = await buildTestingModule(
      ProjectGraphsService,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(ProjectGraphsService);
  });

  const NX_PROJECTS = {
    diagram: "```mermaid\ngraph LR\n```",
    discoverProjects: () => undefined,
    graph: NEIGHBORHOOD,
    kind: "nx",
    method: "exportNxProjectsGraphs",
    projectName: "codependix-nx",
  } as const;

  const MEASURED_PROJECTS = [
    {
      diagram: "```mermaid\nflowchart LR\n```",
      discoverProjects: (projects: readonly NxProject[]): void => {
        vi.mocked(nestjsProjectService.discoverProjects).mockReturnValue(
          projects.map(({ absoluteRoot, name }) => ({
            absoluteRoot,
            name,
            rootModuleExport: undefined,
            rootModuleFile: undefined,
            sourceFolder: undefined,
            tsconfigPath: "/workspace/tsconfig.json",
          })),
        );
      },
      failFor: (projectName: string, error: unknown): void => {
        vi.mocked(nestjsProjectService.exploreProject).mockImplementation(
          async ({ name }) =>
            new Promise((resolve) => {
              resolve(failOrReturn(name === projectName, error, []));
            }),
        );
      },
      graph: MODULE_GRAPH,
      kind: "nestjs",
      method: "exportNestjsModulesProjects",
      projectName: "codependix-cli",
    },
    {
      diagram: "```mermaid\ngraph LR\n```",
      discoverProjects: (projects: readonly NxProject[]): void => {
        vi.mocked(pythonService.discoverProjects).mockReturnValue([]);
        vi.mocked(typescriptService.discoverProjects).mockReturnValue(
          projects.map(({ absoluteRoot, name }) => ({
            absoluteRoot,
            name,
            tsconfigPath: path.join(absoluteRoot, "tsconfig.json"),
          })),
        );
      },
      failFor: (projectName: string, error: unknown): void => {
        vi.mocked(typescriptService.buildProgram).mockImplementation(
          ({ name }) =>
            failOrReturn(
              name === projectName,
              error,
              createMock<TypescriptProjectProgram>(),
            ),
        );
      },
      graph: TYPESCRIPT_IMPORT_GRAPH,
      kind: "typescript",
      method: "exportFileImportsProjects",
      projectName: "codependix-imports",
    },
    {
      diagram: "```mermaid\ngraph LR\n```",
      discoverProjects: (projects: readonly NxProject[]): void => {
        vi.mocked(typescriptService.discoverProjects).mockReturnValue([]);
        vi.mocked(pythonService.discoverProjects).mockReturnValue(
          projects.map(({ absoluteRoot, name }) => ({ absoluteRoot, name })),
        );
      },
      failFor: (projectName: string, error: unknown): void => {
        vi.mocked(pythonService.buildGraph).mockImplementation(({ name }) =>
          failOrReturn(name === projectName, error, {
            ...PYTHON_IMPORT_GRAPH,
            projectName: name,
          }),
        );
      },
      graph: PYTHON_IMPORT_GRAPH,
      kind: "python",
      method: "exportFileImportsProjects",
      projectName: "affirmancy",
    },
  ] as const;

  describe.each([NX_PROJECTS, ...MEASURED_PROJECTS])(
    "$method of a $kind project",
    ({ diagram, discoverProjects, graph, method, projectName }) => {
      let projects: NxProject[];

      beforeEach(() => {
        projects = [{ absoluteRoot: projectRoot, name: projectName, tags: [] }];
        discoverProjects(projects);
      });

      it("skips a project whose resolved target is none", async () => {
        vi.mocked(configurationService.resolveForProject).mockReturnValue({
          json: undefined,
          markdown: undefined,
          target: "none",
        });

        const outcome = await service[method](buildContext({ projects }));

        expect(outcome).toStrictEqual({ failures: [], results: [] });
      });

      it("writes a project's JSON export", async () => {
        resolveToJson("graph.json");

        const outcome = await service[method](buildContext({ projects }));

        expect(outcome).toStrictEqual({
          failures: [],
          results: [
            { isCurrent: true, projectName, staleExports: [], stalePaths: [] },
          ],
        });

        const written = JSON.parse(
          await readFile(path.join(projectRoot, "graph.json"), "utf8"),
        ) as unknown;

        expect(written).toStrictEqual(graph);
      });

      it("reports a missing JSON export as stale in check mode", async () => {
        resolveToJson("graph.json");

        const outcome = await service[method](
          buildContext({ mode: "check", projects }),
        );

        expect(outcome).toStrictEqual({
          failures: [],
          results: [
            {
              isCurrent: false,
              projectName,
              staleExports: [
                { anchor: undefined, difference: "graph", path: "graph.json" },
              ],
              stalePaths: ["graph.json"],
            },
          ],
        });
      });

      it("splices a diagram into an existing anchor block", async () => {
        const readmePath = path.join(projectRoot, "README.md");

        await writeFile(
          readmePath,
          [
            `# ${projectName}`,
            '<!-- codependix:start name="graph" -->',
            "stale",
            '<!-- codependix:end name="graph" -->',
          ].join("\n"),
          "utf8",
        );
        resolveToMarkdown({ anchor: "graph", path: "README.md" });

        const outcome = await service[method](buildContext({ projects }));

        expect(outcome.results[0]?.isCurrent).toBe(true);

        const written = await readFile(readmePath, "utf8");

        expect(written).toContain(diagram);
        expect(written).not.toContain("stale");
      });

      it("writes both a JSON and a markdown export for a both target", async () => {
        vi.mocked(configurationService.resolveForProject).mockReturnValue({
          json: { path: "graph.json" },
          markdown: { anchor: undefined, path: "graph.md" },
          target: "both",
        });

        await service[method](buildContext({ projects }));

        await expect(
          readFile(path.join(projectRoot, "graph.json"), "utf8"),
        ).resolves.toContain(projectName);
        await expect(
          readFile(path.join(projectRoot, "graph.md"), "utf8"),
        ).resolves.toContain("mermaid");
      });
    },
  );

  describe.each(MEASURED_PROJECTS)(
    "$method of a failing $kind project",
    ({ discoverProjects, failFor, method, projectName }) => {
      it.each([
        ["an Error's message", new Error("failed to build"), "failed to build"],
        ["a non-Error's string form", "boom", "boom"],
      ])(
        "records %s, and still processes the other projects",
        async (_description, thrown, error) => {
          const otherProjectRoot = path.join(projectRoot, "other-project");
          const projects = [
            { absoluteRoot: projectRoot, name: projectName, tags: [] },
            { absoluteRoot: otherProjectRoot, name: "other-project", tags: [] },
          ];

          await mkdir(otherProjectRoot, { recursive: true });
          discoverProjects(projects);
          failFor(projectName, thrown);
          resolveToJson("graph.json");

          const outcome = await service[method](buildContext({ projects }));

          expect(outcome).toStrictEqual({
            failures: [{ error, projectName }],
            results: [
              {
                isCurrent: true,
                projectName: "other-project",
                staleExports: [],
                stalePaths: [],
              },
            ],
          });
        },
      );
    },
  );

  describe("exportNxProjectsGraphs", () => {
    it("introduces a new section with the configured description", async () => {
      resolveToMarkdown({ anchor: "nx", path: "described.md" });

      await writeFile(path.join(projectRoot, "described.md"), "# Logger\n");

      await service.exportNxProjectsGraphs(buildContext());

      await expect(
        readFile(path.join(projectRoot, "described.md"), "utf8"),
      ).resolves.toContain("## 🕸️ Codependix\n\nThe graphs, by codependix.\n");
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

    it("explores only the discovered nestjs projects", async () => {
      resolveToJson("codependix-cli.json");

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

    it("builds a program only for the discovered typescript projects", async () => {
      resolveToJson("codependix-imports.json");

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
      resolveToJson("affirmancy.json");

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

    it("builds a graph only for the discovered python projects", async () => {
      resolveToJson("affirmancy.json");

      await service.exportFileImportsProjects(buildPythonContext());

      expect(pythonService.buildGraph).toHaveBeenCalledWith({
        absoluteRoot: projectRoot,
        name: "affirmancy",
      });
    });
  });
});
