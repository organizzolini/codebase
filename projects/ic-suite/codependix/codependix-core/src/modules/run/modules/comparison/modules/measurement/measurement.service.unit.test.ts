import { ConfigurationService } from "@codependix/input";
import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it, vi } from "vitest";

import { LoggerService } from "@codebase/observability";
import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  FIXTURE_CONFIGURATION,
  moduleSource,
  writeWorkspace,
} from "../../../../../../../testing/measured-workspace";
import { projectGraphOf } from "../../../../../../../testing/project-graph";
import { NeighborhoodService } from "../../../../../neighborhood/neighborhood.service";
import { NestjsProjectService } from "../../../../../nestjs-project/nestjs-project.service";
import { PythonService } from "../../../../../python/python.service";
import { TypescriptService } from "../../../../../typescript/typescript.service";
import { WorkspaceGraphService } from "../../../../../workspace-graph/workspace-graph.service";
import { BoundaryCyclesService } from "../../../boundaries/modules/boundary-cycles/boundary-cycles.service";
import { GraphReaderService } from "../../../graph-reader/graph-reader.service";
import { ComparisonService } from "../../comparison.service";

import { describeError } from "./measurement.constants";
import { MeasurementModule } from "./measurement.module";
import { MeasurementService } from "./measurement.service";
import { ModuleImportsService } from "./modules/module-imports/module-imports.service";

import type { FixtureProject } from "../../../../../../../testing/measured-workspace";
import type { MeasureArguments } from "./measurement.types";

/** An app importing a library's module, with file and project cycles. */
const PROJECTS: Record<string, FixtureProject> = {
  app: {
    dependencies: ["lib"],
    files: {
      "src/app.module.ts": moduleSource("AppModule", {
        LibraryModule: "../../lib/src/lib.module",
      }),
      "src/first.ts": 'import "./second";\n',
      "src/second.ts": 'import "./first";\n',
    },
    tags: ["framework:nestjs"],
  },
  lib: {
    dependencies: ["app"],
    files: { "src/lib.module.ts": moduleSource("LibraryModule") },
    tags: ["framework:nestjs"],
  },
  scripts: {
    files: {
      "src/helper.py": "",
      "src/main.py": "import src.helper\n",
    },
    tags: ["language:python"],
  },
};

/** The measurement service over a fixture workspace's own graph. */
async function measured(
  overrides: Partial<MeasureArguments> = {},
  projects: Record<string, FixtureProject> = PROJECTS,
  files: Record<string, string> = {},
): ReturnType<MeasurementService["measure"]> {
  const root = writeWorkspace(projects, files);
  const service = await measurementService(projects);

  return service.measure({
    configurationPath: `${root}/${FIXTURE_CONFIGURATION}`,
    directories: [],
    workingDirectory: root,
    ...overrides,
  });
}

/** The service, its Nx graph read from the fixture. */
async function measurementService(
  projects: Record<string, FixtureProject>,
): Promise<MeasurementService> {
  const { module } = await buildTestingModule(ComparisonService, {
    imports: [MeasurementModule],
  });
  const neighborhoodService: NeighborhoodService = module.get(
    NeighborhoodService,
    { strict: false },
  );
  vi.spyOn(neighborhoodService, "readProjectGraph").mockResolvedValue(
    projectGraphOf(projects),
  );

  return module.get(MeasurementService, { strict: false });
}

describe(MeasurementService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(MeasurementService, {
      mocks: [
        BoundaryCyclesService,
        ConfigurationService,
        GraphReaderService,
        LoggerService,
        ModuleImportsService,
        NeighborhoodService,
        NestjsProjectService,
        PythonService,
        TypescriptService,
        WorkspaceGraphService,
      ],
    });

    expect(instance).toBeInstanceOf(MeasurementService);
  });

  it("measures the three graphs, naming files from the workspace root", async () => {
    const measurement = await measured();
    const app = { name: "app", project: "app" };
    const library = { name: "lib", project: "lib" };
    const first = { name: "packages/app/src/first.ts", project: "app" };
    const second = { name: "packages/app/src/second.ts", project: "app" };

    expect(measurement.graphs.nxProjects).toStrictEqual({
      cycles: [[app, library]],
      edges: [
        { implicit: false, source: app, target: library },
        { implicit: false, source: library, target: app },
      ],
    });
    expect(measurement.graphs.nestjsModules.edges).toStrictEqual([
      {
        source: {
          file: "packages/app/src/app.module.ts",
          name: "AppModule",
          project: "app",
        },
        target: {
          file: "packages/lib/src/lib.module.ts",
          name: "LibraryModule",
          project: "lib",
        },
      },
    ]);
    expect(measurement.graphs.fileImports.cycles).toStrictEqual([
      [first, second],
    ]);
    expect(measurement.graphs.fileImports.edges).toContainEqual({
      source: { name: "packages/scripts/src/main.py", project: "scripts" },
      target: { name: "packages/scripts/src/helper.py", project: "scripts" },
    });
    expect(measurement.projects.map(({ name }) => name)).toStrictEqual([
      "app",
      "lib",
      "scripts",
    ]);
  });

  it("covers only the named directories, keeping the edges into them", async () => {
    const measurement = await measured({ directories: ["packages/lib"] });

    expect(measurement.projects).toStrictEqual([
      { name: "lib", root: "packages/lib" },
    ]);
    expect(measurement.graphs.nxProjects.edges).toHaveLength(2);
    expect(measurement.graphs.fileImports.edges).toStrictEqual([]);
    expect(measurement.graphs.nestjsModules.edges).toStrictEqual([]);
  });

  it("lists the folders each selection entry names, by name, root or tag", async () => {
    const root = writeWorkspace(PROJECTS, {});
    const service = await measurementService(PROJECTS);

    await expect(
      service.matchSelection({
        configurationPath: `${root}/${FIXTURE_CONFIGURATION}`,
        selection: {
          projects: "app, packages/l*,gone",
          tags: "language:python",
        },
        workingDirectory: root,
      }),
    ).resolves.toStrictEqual([
      { entry: "app", roots: ["packages/app"] },
      { entry: "packages/l*", roots: ["packages/lib"] },
      { entry: "gone", roots: [] },
      { entry: "language:python", roots: ["packages/scripts"] },
    ]);
  });

  it("tells two modules of one class name apart", async () => {
    const measurement = await measured(
      {},
      {
        app: {
          dependencies: ["core"],
          files: {
            "src/run.module.ts": [
              'import { Module } from "@nestjs/common";',
              'import { RunModule as CoreModule } from "../../core/src/run.module";',
              "export class RunModule {}",
              "Module({ imports: [CoreModule] })(RunModule);",
              "",
            ].join("\n"),
          },
          tags: ["framework:nestjs"],
        },
        core: {
          files: { "src/run.module.ts": moduleSource("RunModule") },
          tags: ["framework:nestjs"],
        },
      },
    );

    expect(measurement.graphs.nestjsModules).toStrictEqual({
      cycles: [],
      edges: [
        {
          source: {
            file: "packages/app/src/run.module.ts",
            name: "RunModule",
            project: "app",
          },
          target: {
            file: "packages/core/src/run.module.ts",
            name: "RunModule",
            project: "core",
          },
        },
      ],
    });
  });

  it("names a module no project declares by its class alone", async () => {
    const warn = vi.spyOn(LoggerService.prototype, "warn");

    const measurement = await measured(
      {},
      {
        app: {
          files: {
            "further.ts": moduleSource("FurtherModule"),
            "outside.ts": moduleSource("OutsideModule", {
              FurtherModule: "./further",
            }),
            "src/app.module.ts": moduleSource("AppModule", {
              OutsideModule: "../outside",
            }),
          },
          tags: ["framework:nestjs"],
        },
      },
    );

    expect(
      measurement.graphs.nestjsModules.edges.map(({ target }) => target),
    ).toStrictEqual([{ name: "OutsideModule" }]);
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining("not listed"),
      undefined,
      { imports: ["OutsideModule → FurtherModule"], project: "app" },
    );
  });

  it("says which imports it drops for an end no project declares", async () => {
    const warn = vi.spyOn(LoggerService.prototype, "warn");

    const measurement = await measured(
      { directories: ["packages/app"] },
      {
        app: {
          dependencies: ["lib"],
          files: {
            "src/app.module.ts": moduleSource("AppModule", {
              LibraryModule: "../../lib/src/lib.module",
            }),
          },
          tags: ["framework:nestjs"],
        },
        lib: {
          files: {
            "outside.ts": moduleSource("OutsideModule"),
            "src/lib.module.ts": moduleSource("LibraryModule", {
              OutsideModule: "../outside",
            }),
          },
          tags: ["framework:nestjs"],
        },
      },
    );

    expect(measurement.graphs.nestjsModules.edges).toHaveLength(1);
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining("not listed"),
      undefined,
      { imports: ["LibraryModule → OutsideModule"], project: "app" },
    );
  });

  it.each([
    ["the shared one names a file this side lacks", "src/gone.module.ts"],
    ["the shared one names none", undefined],
  ])("boots its own root module where %s", async (_case, file) => {
    const rootModules = (named: string): string =>
      JSON.stringify({
        nestjsModules: {
          rootModules: { app: { export: "AppModule", file: named } },
        },
        projectConfigurationPath: FIXTURE_CONFIGURATION,
        projectTsconfigPath: "tsconfig.json",
      });
    const root = writeWorkspace(PROJECTS, {
      "own.json": rootModules("src/app.module.ts"),
      ...(file === undefined ? {} : { "shared.json": rootModules(file) }),
    });
    const service = await measurementService(PROJECTS);

    const measurement = await service.measure({
      configurationPath: `${root}/${file === undefined ? FIXTURE_CONFIGURATION : "shared.json"}`,
      directories: ["packages/app"],
      ownConfigurationPath: `${root}/own.json`,
      workingDirectory: root,
    });

    expect(measurement.graphs.nestjsModules.edges).toHaveLength(1);
  });

  it("reads nothing from its own configuration in an older format", async () => {
    const root = writeWorkspace(PROJECTS, {
      "own.json": JSON.stringify({ graphs: ["nx"] }),
    });
    const service = await measurementService(PROJECTS);
    const warn = vi.spyOn(LoggerService.prototype, "warn");

    const measurement = await service.measure({
      configurationPath: `${root}/${FIXTURE_CONFIGURATION}`,
      directories: [],
      ownConfigurationPath: `${root}/own.json`,
      workingDirectory: root,
    });

    expect(measurement.graphs.nestjsModules.edges).toHaveLength(1);
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining("older format"),
      undefined,
      expect.objectContaining({ projects: ["app", "lib"] }),
    );
  });

  it.each([
    ["a syntax error", "own.json", { "own.json": "{" }],
    ["a failed import", "own.ts", { "own.ts": 'import "./gone";\n' }],
    ["a wrong path", "gone.json", {}],
  ])(
    "surfaces %s in its own configuration, naming the projects",
    async (_case, own, files: Record<string, string>) => {
      const root = writeWorkspace(PROJECTS, files);
      const service = await measurementService(PROJECTS);

      await expect(
        service.measure({
          configurationPath: `${root}/${FIXTURE_CONFIGURATION}`,
          directories: [],
          ownConfigurationPath: `${root}/${own}`,
          workingDirectory: root,
        }),
      ).rejects.toThrow(/the configuration of app, lib could not be read: ./);
    },
  );

  it("lists once an import two containers hold", async () => {
    const measurement = await measured(
      {},
      {
        app: {
          dependencies: ["lib"],
          files: PROJECTS["app"]?.files ?? {},
          tags: ["framework:nestjs"],
        },
        lib: {
          files: {
            "src/leaf.module.ts": moduleSource("LeafModule"),
            "src/lib.module.ts": moduleSource("LibraryModule", {
              LeafModule: "./leaf.module",
            }),
          },
          tags: ["framework:nestjs"],
        },
      },
    );

    expect(
      measurement.graphs.nestjsModules.edges.map(
        ({ source, target }) => `${source.name} ${target.name}`,
      ),
    ).toStrictEqual(["AppModule LibraryModule", "LibraryModule LeafModule"]);
  });

  it("lists once the imports of a module registered twice", async () => {
    const measurement = await measured(
      {},
      {
        app: {
          files: {
            "src/app.module.ts": [
              'import { Module } from "@nestjs/common";',
              'import { SettingsModule } from "./settings.module";',
              "export class AppModule {}",
              'Module({ imports: [SettingsModule.forRoot("a"), SettingsModule.forRoot("b")] })(AppModule);',
              "",
            ].join("\n"),
            "src/leaf.module.ts": moduleSource("LeafModule"),
            "src/settings.module.ts": [
              'import { LeafModule } from "./leaf.module";',
              "export class SettingsModule {",
              "  static forRoot(key) {",
              "    return { imports: [LeafModule], module: SettingsModule, providers: [{ provide: key, useValue: key }] };",
              "  }",
              "}",
              "",
            ].join("\n"),
          },
          tags: ["framework:nestjs"],
        },
      },
    );

    expect(
      measurement.graphs.nestjsModules.edges.map(
        ({ source, target }) => `${source.name} ${target.name}`,
      ),
    ).toStrictEqual(["AppModule SettingsModule", "SettingsModule LeafModule"]);
  });

  it("shows Nx's own error, with the plugin it names", async () => {
    const service = await measurementService(PROJECTS);
    const { module } = await buildTestingModule(ComparisonService, {
      imports: [MeasurementModule],
    });
    const neighborhoodService: NeighborhoodService = module.get(
      NeighborhoodService,
      { strict: false },
    );
    const failing: MeasurementService = module.get(MeasurementService, {
      strict: false,
    });
    const plugin = Object.assign(new Error("Failed to load 1 Nx plugin(s)"), {
      errors: [new Error("@codometer/nx: no such file")],
    });
    vi.spyOn(neighborhoodService, "readProjectGraph").mockRejectedValue(
      Object.assign(new Error("Failed to process project graph."), {
        errors: [["packages/app/project.json", plugin]],
      }),
    );
    const root = writeWorkspace(PROJECTS);

    expect(service).not.toBe(failing);
    await expect(
      failing.measure({
        configurationPath: `${root}/${FIXTURE_CONFIGURATION}`,
        directories: [],
        workingDirectory: root,
      }),
    ).rejects.toThrow(
      /the Nx project graph could not be built: Failed to process project graph\.\npackages\/app\/project\.json: Failed to load 1 Nx plugin\(s\)\n@codometer\/nx: no such file/,
    );
  });

  it("names the project whose modules cannot be built", async () => {
    await expect(
      measured(
        {},
        {
          app: {
            files: { "src/app.module.ts": 'throw new Error("broken");\n' },
            tags: ["framework:nestjs"],
          },
        },
      ),
    ).rejects.toThrow(/the NestJS module graph of app could not be built/);
  });

  it("names the project whose file imports cannot be built", async () => {
    const root = writeWorkspace(PROJECTS);
    const { module } = await buildTestingModule(ComparisonService, {
      imports: [MeasurementModule],
    });
    const neighborhoodService: NeighborhoodService = module.get(
      NeighborhoodService,
      { strict: false },
    );
    const typescriptService: TypescriptService = module.get(TypescriptService, {
      strict: false,
    });
    const service: MeasurementService = module.get(MeasurementService, {
      strict: false,
    });
    vi.spyOn(neighborhoodService, "readProjectGraph").mockResolvedValue(
      projectGraphOf(PROJECTS),
    );
    vi.spyOn(typescriptService, "buildProgram").mockReturnValue(
      createMock<ReturnType<TypescriptService["buildProgram"]>>(),
    );
    vi.spyOn(typescriptService, "buildGraph").mockImplementation(() => {
      throw new Error("unreadable");
    });

    await expect(
      service.measure({
        configurationPath: `${root}/${FIXTURE_CONFIGURATION}`,
        directories: [],
        workingDirectory: root,
      }),
    ).rejects.toThrow(
      /the file import graph of app could not be built: unreadable/,
    );
  });

  it.each([
    ["a thrown string", "stopped", "stopped"],
    ["anything else thrown", 3, ""],
    [
      "an error naming its plugin, and its cause",
      Object.assign(new Error("failed", { cause: new Error("why") }), {
        pluginName: "@codometer/nx",
      }),
      "[@codometer/nx] failed\nwhy",
    ],
    ["a tuple with no file", [null, new Error("failed")], "failed"],
  ])("describes %s", (_case, error, described) => {
    expect(describeError(error)).toBe(described);
  });
});
