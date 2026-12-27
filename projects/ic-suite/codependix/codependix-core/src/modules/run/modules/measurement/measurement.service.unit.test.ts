import {
  ConfigurationService,
  PythonService,
  TypescriptService,
} from "@codependix/input";
import { createMock } from "@golevelup/ts-vitest";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { ModuleGraphService } from "../../../module-graph/module-graph.service";
import { NeighborhoodService } from "../../../neighborhood/neighborhood.service";
import { NestjsProjectService } from "../../../nestjs-project/nestjs-project.service";

import { createBuiltGraphs } from "./measurement.constants";
import { MeasurementService } from "./measurement.service";
import { FileImportsWorkspaceGraphService } from "./modules/file-imports-workspace-graph/file-imports-workspace-graph.service";
import { NestjsModulesWorkspaceGraphService } from "./modules/nestjs-modules-workspace-graph/nestjs-modules-workspace-graph.service";
import { WorkspaceGraphService } from "./modules/workspace-graph/workspace-graph.service";

import type { NxProject } from "../../../neighborhood/neighborhood.types";
import type { MeasurementContext } from "./measurement.types";
import type { BuiltTestingModule } from "@codebase/testing/nestjs";
import type { DeepMocked } from "@golevelup/ts-vitest";

const PROJECT: NxProject = { absoluteRoot: "/app", name: "app", tags: [] };

const OTHER: NxProject = { absoluteRoot: "/lib", name: "lib", tags: [] };

const NESTJS_PROJECT = {
  absoluteRoot: "/app",
  name: "app",
  rootModuleExport: undefined,
  rootModuleFile: undefined,
  sourceFolder: undefined,
  tsconfigPath: "/workspace/tsconfig.json",
};

const TYPESCRIPT_PROJECT = {
  absoluteRoot: "/app",
  name: "app",
  tsconfigPath: "/app/tsconfig.json",
};

/** One run's context, with nothing built yet. */
function buildContext(): MeasurementContext {
  return {
    builtGraphs: createBuiltGraphs(),
    configuration: {
      exclude: [],
      nestjsRootModules: {},
      nestjsSourceFolder: undefined,
      projectDetection: "contents",
      projectTsconfigPath: "tsconfig.json",
    },
    graph: {
      dependencies: {
        app: [{ source: "app", target: "lib", type: "static" }],
      },
      nodes: {},
    },
    workingDirectory: "/",
  };
}

describe(MeasurementService, () => {
  let configurationService: DeepMocked<ConfigurationService>;
  let logger: BuiltTestingModule<unknown>["logger"];
  let moduleGraphService: DeepMocked<ModuleGraphService>;
  let nestjsProjectService: DeepMocked<NestjsProjectService>;
  let pythonService: DeepMocked<PythonService>;
  let service: MeasurementService;
  let typescriptService: DeepMocked<TypescriptService>;

  beforeEach(async () => {
    configurationService = createMock<ConfigurationService>();
    configurationService.isProjectExcluded.mockReturnValue(false);
    moduleGraphService = createMock<ModuleGraphService>();
    nestjsProjectService = createMock<NestjsProjectService>();
    pythonService = createMock<PythonService>();
    typescriptService = createMock<TypescriptService>();
    nestjsProjectService.discoverProjects.mockReturnValue([NESTJS_PROJECT]);
    nestjsProjectService.exploreProject.mockResolvedValue([]);
    moduleGraphService.buildGraph.mockReturnValue({
      ambientModuleNames: [],
      edges: [{ source: "AppModule", target: "CoreModule" }],
      isolatedModuleNames: [],
      nodes: [
        { declaringFile: "src/app.module.ts", name: "AppModule" },
        { declaringFile: "src/core.module.ts", name: "CoreModule" },
      ],
      projectName: "app",
    });
    pythonService.discoverProjects.mockReturnValue([PROJECT]);
    pythonService.buildGraph.mockReturnValue({
      edges: [],
      fileNames: ["main.py"],
      isolatedFileNames: ["main.py"],
      projectName: "app",
    });
    typescriptService.discoverProjects.mockReturnValue([TYPESCRIPT_PROJECT]);
    typescriptService.buildGraph.mockReturnValue({
      edges: [],
      fileNames: ["index.ts"],
      isolatedFileNames: ["index.ts"],
      projectName: "app",
    });
    ({ instance: service, logger } = await buildTestingModule(
      MeasurementService,
      {
        providers: [
          FileImportsWorkspaceGraphService,
          NeighborhoodService,
          NestjsModulesWorkspaceGraphService,
          WorkspaceGraphService,
          { provide: ConfigurationService, useValue: configurationService },
          { provide: ModuleGraphService, useValue: moduleGraphService },
          { provide: NestjsProjectService, useValue: nestjsProjectService },
          { provide: PythonService, useValue: pythonService },
          { provide: TypescriptService, useValue: typescriptService },
        ],
      },
    ));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(MeasurementService, {
      mocks: [
        ConfigurationService,
        FileImportsWorkspaceGraphService,
        ModuleGraphService,
        NeighborhoodService,
        NestjsModulesWorkspaceGraphService,
        NestjsProjectService,
        PythonService,
        TypescriptService,
        WorkspaceGraphService,
      ],
    });

    expect(instance).toBeInstanceOf(MeasurementService);
  });

  it("reads no excluded project at any level", () => {
    const context = buildContext();
    configurationService.isProjectExcluded.mockImplementation(
      ({ projectName, projectRoot }) =>
        projectName === "lib" && projectRoot === "lib",
    );

    service.listNestjsProjects(context, [PROJECT, OTHER]);
    service.listPythonProjects(context, [PROJECT, OTHER]);
    service.listTypescriptProjects(context, [PROJECT, OTHER]);

    expect(nestjsProjectService.discoverProjects).toHaveBeenCalledWith(
      [PROJECT],
      context.configuration,
      "/",
    );
    expect(pythonService.discoverProjects).toHaveBeenCalledWith(
      [PROJECT],
      context.configuration,
    );
    expect(typescriptService.discoverProjects).toHaveBeenCalledWith(
      [PROJECT],
      "tsconfig.json",
    );
  });

  it("names each project that holds nothing to judge, once, with the reason", async () => {
    const context = buildContext();
    const empty = {
      edges: [],
      fileNames: [],
      isolatedFileNames: [],
      projectName: "app",
    };
    pythonService.buildGraph.mockReturnValue(empty);
    typescriptService.buildGraph.mockReturnValue(empty);
    moduleGraphService.buildGraph.mockReturnValue({
      ambientModuleNames: [],
      edges: [],
      isolatedModuleNames: [],
      nodes: [],
      projectName: "app",
    });
    nestjsProjectService.explainMissingModules.mockReturnValue(
      "/app/lib does not exist",
    );

    for (const _reader of ["first", "second"]) {
      await service.listNestjsProjects(context, [PROJECT])[0]?.read();
      service.listPythonProjects(context, [PROJECT])[0]?.read();
      service.listTypescriptProjects(context, [PROJECT])[0]?.read();
    }

    expect(
      vi.mocked(logger.info).mock.calls.map((call) => call[2]),
    ).toStrictEqual([
      { project: "app", reason: "/app/lib does not exist" },
      { project: "app", reason: "no .py file found" },
      { project: "app", reason: "tsconfig.json names no source file" },
    ]);
  });

  it("builds no project's graph before it is read", () => {
    const context = buildContext();

    service.listNestjsProjects(context, [PROJECT]);
    service.listPythonProjects(context, [PROJECT]);
    service.listTypescriptProjects(context, [PROJECT]);

    expect(nestjsProjectService.exploreProject).not.toHaveBeenCalled();
    expect(pythonService.buildGraph).not.toHaveBeenCalled();
    expect(typescriptService.buildProgram).not.toHaveBeenCalled();
  });

  it("builds each file import graph once, for each project and for them all", () => {
    const context = buildContext();
    const [typescript] = service.listTypescriptProjects(context, [PROJECT]);
    const [python] = service.listPythonProjects(context, [PROJECT]);

    expect(typescript?.read()).toBe(typescript?.read());
    expect(python?.read()).toBe(python?.read());
    expect(service.measureFileImports(context, [PROJECT])).toStrictEqual({
      edges: [],
      fileNames: ["app/index.ts", "app/main.py"],
    });
    expect(typescriptService.buildProgram).toHaveBeenCalledExactlyOnceWith(
      TYPESCRIPT_PROJECT,
    );
    expect(pythonService.buildGraph).toHaveBeenCalledExactlyOnceWith(PROJECT);
  });

  it("explores each container once, keeping its tree", async () => {
    const context = buildContext();
    const tree = [{ imports: [], name: "AppModule" }];
    nestjsProjectService.exploreProject.mockResolvedValue(tree);

    const [project] = service.listNestjsProjects(context, [PROJECT]);
    const first = await project?.read();

    expect(first?.tree).toBe(tree);
    await expect(project?.read()).resolves.toBe(first);
    await expect(
      service.measureNestjsModules(context, [PROJECT]),
    ).resolves.toStrictEqual({
      edges: [{ source: "app/AppModule", target: "app/CoreModule" }],
      moduleNames: ["app/AppModule", "app/CoreModule"],
    });
    expect(nestjsProjectService.exploreProject).toHaveBeenCalledExactlyOnceWith(
      NESTJS_PROJECT,
    );
  });

  it("explores a container once for two readers at the same time", async () => {
    const [project] = service.listNestjsProjects(buildContext(), [PROJECT]);
    const [first, second] = await Promise.all([
      project?.read(),
      project?.read(),
    ]);

    expect(second).toBe(first);
    expect(nestjsProjectService.exploreProject).toHaveBeenCalledExactlyOnceWith(
      NESTJS_PROJECT,
    );
  });

  it("tries a container that failed again", async () => {
    nestjsProjectService.exploreProject.mockRejectedValueOnce(
      new Error("boom"),
    );
    const [project] = service.listNestjsProjects(buildContext(), [PROJECT]);

    await expect(project?.read()).rejects.toThrow("boom");
    await expect(project?.read()).resolves.toMatchObject({ tree: [] });
  });

  it("draws the Nx graph once for each set of projects", () => {
    const context = buildContext();
    const both = service.measureNxProjects(context, [PROJECT, OTHER]);

    expect(both.edges).toStrictEqual([
      { implicit: false, source: "app", target: "lib" },
    ]);
    expect(service.measureNxProjects(context, [PROJECT, OTHER])).toBe(both);
    expect(service.measureNxProjects(context, [PROJECT]).edges).toStrictEqual(
      [],
    );
  });

  it("draws a project's neighborhood once for each set of projects", () => {
    const context = buildContext();
    const [both] = service.listNxProjects(context, [PROJECT, OTHER]);
    const [alone] = service.listNxProjects(context, [PROJECT]);

    expect(both?.read()).toBe(both?.read());
    expect(both?.read().dependencies).toStrictEqual(["lib"]);
    expect(alone?.read().dependencies).toStrictEqual([]);
  });

  it("tells each project's own Nx dependencies", () => {
    const measured = service.listNxProjects(buildContext(), [PROJECT, OTHER]);

    expect(
      measured.map((project) => {
        const { dependencies, dependents } = project.read();

        return { dependencies, dependents, name: project.name };
      }),
    ).toStrictEqual([
      { dependencies: ["lib"], dependents: [], name: "app" },
      { dependencies: [], dependents: ["app"], name: "lib" },
    ]);
  });

  it("builds again for another run", () => {
    for (const context of [buildContext(), buildContext()]) {
      service.measureFileImports(context, [PROJECT]);
    }

    expect(typescriptService.buildProgram).toHaveBeenCalledTimes(2);
  });
});
