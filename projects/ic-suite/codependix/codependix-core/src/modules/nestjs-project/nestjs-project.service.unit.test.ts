import path from "node:path";

import {
  ModuleClassesService,
  NestjsSourceService,
  TypescriptService,
} from "@codependix/input";
import { createMock } from "@golevelup/ts-vitest";
import { ModulesContainer, NestFactory } from "@nestjs/core";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { MainModule } from "../../../testing/codependix-nestjs-modules.module";

import { NestjsProjectService } from "./nestjs-project.service";

import type {
  NestjsConfiguration,
  NestjsProject,
} from "./nestjs-project.types";
import type { BuiltTestingModule } from "@codebase/testing/nestjs";
import type { ImportFile, ModuleFile } from "@codependix/input";
import type { INestApplicationContext } from "@nestjs/common";

/** Imports a module file as the test runner compiles it. */
const LOADER = {
  provide: TypescriptService,
  useValue: {
    loadProject: async <Result>(
      _project: NestjsProject,
      load: (importFile: ImportFile) => Promise<Result>,
      onRejection: (reason: unknown) => void,
    ): Promise<Result> => {
      onRejection(new Error("no database\nmore"));
      onRejection("no reason");

      return load(
        async (fileName) =>
          (await import(fileName)) as Readonly<Record<string, unknown>>,
      );
    },
  },
};

/** The configuration of a workspace naming no root module. */
const CONFIGURATION: NestjsConfiguration = {
  nestjsRootModules: {},
  nestjsSourceFolder: undefined,
  projectDetection: "contents",
  projectTsconfigPath: "tsconfig.json",
};

/** A real module file of this package, as the source reader tells it. */
const MODULE_GRAPH_FILE: ModuleFile = {
  fileName: path.join(
    process.cwd(),
    "src/modules/module-graph/module-graph.module.ts",
  ),
  isModuleFile: true,
  moduleNames: [],
};

/** This package's test application, as the source reader tells it. */
const MAIN_FILE: ModuleFile = {
  fileName: path.join(
    process.cwd(),
    "testing/codependix-nestjs-modules.module.ts",
  ),
  isModuleFile: false,
  moduleNames: ["MainModule"],
};

/** The part of a NestJS `Module` the explorer reads. */
interface ContainerModule {
  readonly imports: Set<ContainerModule>;
  readonly name: string;
}

/** Mocked container modules, in registration order, with their imports. */
let containerModules: [name: string, imports: string[]][] = [];

/** Root modules the mocked container was built from, in call order. */
const exploredRootModules: unknown[] = [];

/** The class behind `NestFactory`, whose own instance the service makes. */
const factory = Object.getPrototypeOf(NestFactory) as typeof NestFactory;

describe(NestjsProjectService, () => {
  const createApplicationContext = vi.spyOn(
    factory,
    "createApplicationContext",
  );
  let logger: BuiltTestingModule<unknown>["logger"];
  let service: NestjsProjectService;
  const nestjsSourceService = createMock<NestjsSourceService>();

  beforeAll(async () => {
    ({ instance: service, logger } = await buildTestingModule(
      NestjsProjectService,
      {
        providers: [
          LOADER,
          ModuleClassesService,
          { provide: NestjsSourceService, useValue: nestjsSourceService },
        ],
      },
    ));
  });

  beforeEach(() => {
    containerModules = [];
    exploredRootModules.length = 0;
    vi.clearAllMocks();
    nestjsSourceService.isNestjsProject.mockImplementation(({ tags }) =>
      tags.includes("framework:nestjs"),
    );
    nestjsSourceService.listModuleFiles.mockImplementation(
      ({ rootModuleFile }) => (rootModuleFile === undefined ? [] : [MAIN_FILE]),
    );
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(NestjsProjectService, {
      providers: [
        LOADER,
        ModuleClassesService,
        { provide: NestjsSourceService, useValue: nestjsSourceService },
      ],
    });

    expect(instance).toBeInstanceOf(NestjsProjectService);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(NestjsProjectService, {
      providers: [
        LOADER,
        ModuleClassesService,
        { provide: NestjsSourceService, useValue: nestjsSourceService },
      ],
    });
  });

  describe("describeProject", () => {
    it("records the root module the configuration names for a project", () => {
      const absoluteRoot = "/workspace/applications/caelundas";

      expect(
        service.describeProject(
          {
            absoluteRoot,
            name: "caelundas",
            nestedRoots: ["/workspace/nested"],
          },
          {
            ...CONFIGURATION,
            nestjsRootModules: {
              caelundas: {
                export: "CaelundasModule",
                file: "src/caelundas.module.ts",
              },
            },
            nestjsSourceFolder: "lib",
          },
        ),
      ).toStrictEqual({
        absoluteRoot,
        name: "caelundas",
        nestedRoots: ["/workspace/nested"],
        rootModuleExport: "CaelundasModule",
        rootModuleFile: path.join(absoluteRoot, "src/caelundas.module.ts"),
        sourceFolder: "lib",
        tsconfigPath: path.join(absoluteRoot, "tsconfig.json"),
      });
    });

    it("leaves the root module undefined for a project the configuration does not name", () => {
      const project = service.describeProject(
        { absoluteRoot: "/workspace/packages/logging", name: "logger" },
        CONFIGURATION,
      );

      expect(project.rootModuleFile).toBeUndefined();
      expect(project.rootModuleExport).toBeUndefined();
    });
  });

  describe("discoverProjects", () => {
    it("keeps only the NestJS projects", () => {
      const discovered = service.discoverProjects(
        [
          {
            absoluteRoot: "/workspace/applications/caelundas",
            name: "caelundas",
            tags: ["framework:nestjs"],
          },
          {
            absoluteRoot: "/workspace/applications/lexico",
            name: "lexico",
            tags: ["framework:react"],
          },
        ],
        CONFIGURATION,
        "/workspace",
      );

      expect(discovered.map((project) => project.name)).toStrictEqual([
        "caelundas",
      ]);
    });

    it("describes each discovered project", () => {
      const discovered = service.discoverProjects(
        [
          {
            absoluteRoot: "/workspace/packages/logging",
            name: "logger",
            nestedRoots: [],
            tags: ["framework:nestjs"],
          },
          {
            absoluteRoot: "/workspace/applications/caelundas",
            name: "caelundas",
            nestedRoots: ["/workspace/nested"],
            tags: ["framework:nestjs"],
          },
        ],
        {
          ...CONFIGURATION,
          nestjsRootModules: {
            caelundas: {
              export: "MainModule",
              file: "src/caelundas.module.ts",
            },
          },
        },
        "/workspace",
      );

      expect(discovered).toStrictEqual([
        {
          absoluteRoot: "/workspace/packages/logging",
          name: "logger",
          nestedRoots: [],
          rootModuleExport: undefined,
          rootModuleFile: undefined,
          sourceFolder: undefined,
          tsconfigPath: "/workspace/packages/logging/tsconfig.json",
        },
        {
          absoluteRoot: "/workspace/applications/caelundas",
          name: "caelundas",
          nestedRoots: ["/workspace/nested"],
          rootModuleExport: "MainModule",
          rootModuleFile: path.join(
            "/workspace/applications/caelundas",
            "src/caelundas.module.ts",
          ),
          sourceFolder: undefined,
          tsconfigPath: "/workspace/applications/caelundas/tsconfig.json",
        },
      ]);
    });
  });

  describe("exploreProject", () => {
    /** Points at this project so the dynamic import resolves. */
    function buildProject(
      rootModuleFile: string | undefined,
      rootModuleExport = "MainModule",
    ): NestjsProject {
      return {
        absoluteRoot: process.cwd(),
        name: "codependix-nestjs-modules",
        rootModuleExport:
          rootModuleFile === undefined ? undefined : rootModuleExport,
        rootModuleFile:
          rootModuleFile === undefined
            ? undefined
            : path.join(process.cwd(), rootModuleFile),
        sourceFolder: undefined,
        tsconfigPath: path.join(process.cwd(), "tsconfig.json"),
      };
    }

    /**
     * Builds the `ModulesContainer` the mocked container hands out, linking
     * each module to the ones it imports the way NestJS does: by reference.
     */
    function buildModulesContainer(): Map<string, ContainerModule> {
      const modules = new Map<string, ContainerModule>(
        containerModules.map(([name]) => [name, { imports: new Set(), name }]),
      );

      for (const [name, imports] of containerModules) {
        for (const importedName of imports) {
          const importedModule = modules.get(importedName);

          if (importedModule !== undefined) {
            modules.get(name)?.imports.add(importedModule);
          }
        }
      }

      return modules;
    }

    /** Records the root module the container was asked to build. */
    function mockApplicationContext(): void {
      createApplicationContext.mockImplementation(
        async (rootModule: unknown): Promise<INestApplicationContext> => {
          await Promise.resolve();
          exploredRootModules.push(rootModule);

          return createMock<INestApplicationContext>({
            get: vi.fn<(token: unknown) => Map<string, ContainerModule>>(
              (token: unknown) => {
                expect(token).toBe(ModulesContainer);

                return buildModulesContainer();
              },
            ),
          });
        },
      );
    }

    it("explores the root module a project exports", async () => {
      mockApplicationContext();
      containerModules = [["MainModule", []]];

      const tree = await service.exploreProject(
        buildProject("testing/codependix-nestjs-modules.module.ts"),
      );

      expect(tree).toMatchObject([
        {
          declaringFile: "testing/codependix-nestjs-modules.module.ts",
          imports: [],
          name: "MainModule",
        },
      ]);
      expect(exploredRootModules[0]).toBe(MainModule);
      expect(exploredRootModules[0]).toHaveProperty("name", "MainModule");
    });

    it("logs before closing the project's container", async () => {
      mockApplicationContext();

      await service.exploreProject(
        buildProject("testing/codependix-nestjs-modules.module.ts"),
      );

      expect(logger.debug).toHaveBeenCalledWith(
        "🚀 Booted a project's container",
        undefined,
        {
          project: "codependix-nestjs-modules",
        },
      );
    });

    it("warns of each rejection the project's code leaves unhandled", async () => {
      mockApplicationContext();

      await service.exploreProject(buildProject(undefined));

      for (const reason of ["no database", "no reason"]) {
        expect(logger.warn).toHaveBeenCalledWith(
          "🫨 Ignored a rejection that a project's code did not handle",
          undefined,
          { project: "codependix-nestjs-modules", reason },
        );
      }
    });

    it("builds the container in preview mode so nothing is instantiated", async () => {
      mockApplicationContext();

      await service.exploreProject(
        buildProject("testing/codependix-nestjs-modules.module.ts"),
      );

      expect(createApplicationContext).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({ preview: true }),
      );
    });

    it("rejects a root module file that does not export the configured class", async () => {
      mockApplicationContext();

      await expect(
        service.exploreProject(
          buildProject(
            "testing/codependix-nestjs-modules.module.ts",
            "ConfiguredModule",
          ),
        ),
      ).rejects.toThrow("ConfiguredModule");
    });

    it("rejects a root module file that exports no MainModule", async () => {
      mockApplicationContext();

      await expect(
        service.exploreProject(
          buildProject("src/modules/module-graph/module-graph.module.ts"),
        ),
      ).rejects.toThrow("MainModule");
    });

    /** Has the source reader find this package's own `module-graph` module. */
    function mockPackageTree(): void {
      nestjsSourceService.listModuleFiles.mockReturnValue([MODULE_GRAPH_FILE]);
    }

    it("attaches declaring files to explored library modules", async () => {
      mockApplicationContext();
      mockPackageTree();
      containerModules = [["ModuleGraphModule", []]];

      const tree = await service.exploreProject(buildProject(undefined));

      expect(tree).toMatchObject([
        {
          declaringFile: "src/modules/module-graph/module-graph.module.ts",
          imports: [],
          name: "ModuleGraphModule",
        },
      ]);
    });

    it("roots a library package in a synthetic module built from its own", async () => {
      mockApplicationContext();
      mockPackageTree();

      await service.exploreProject(buildProject(undefined));

      expect(exploredRootModules[0]).toHaveProperty(
        "module.name",
        "SyntheticRootModule",
      );
    });

    it("imports every module the package defines into the synthetic root", async () => {
      mockApplicationContext();
      mockPackageTree();

      await service.exploreProject(buildProject(undefined));

      // The config scaffolding is imported first, then the package's own.
      expect(exploredRootModules[0]).toHaveProperty(
        "imports.1.name",
        "ModuleGraphModule",
      );
    });

    it("leaves out what a file exports beside the modules it declares", async () => {
      mockApplicationContext();
      nestjsSourceService.listModuleFiles.mockReturnValue([
        {
          ...MODULE_GRAPH_FILE,
          isModuleFile: false,
          moduleNames: ["OtherModule"],
        },
      ]);

      await service.exploreProject(buildProject(undefined));

      expect(exploredRootModules[0]).not.toHaveProperty("imports.1");
    });

    it("keeps the synthetic root's config scaffolding out of the graph", async () => {
      mockApplicationContext();
      containerModules = [
        ["SyntheticRootModule", ["ConfigModule"]],
        ["ConfigModule", []],
      ];

      const tree = await service.exploreProject(buildProject(undefined));

      expect(tree).toStrictEqual([]);
    });

    it("roots a package declaring no module in an empty synthetic one", async () => {
      mockApplicationContext();

      await service.exploreProject(buildProject(undefined));

      expect(exploredRootModules[0]).toHaveProperty(
        "module.name",
        "SyntheticRootModule",
      );
      expect(exploredRootModules[0]).not.toHaveProperty("imports.1");
    });

    it("leaves ConfigModule in the graph of a project that declares it", async () => {
      mockApplicationContext();
      containerModules = [
        ["MainModule", ["ConfigModule"]],
        ["ConfigModule", []],
      ];

      const tree = await service.exploreProject(
        buildProject("testing/codependix-nestjs-modules.module.ts"),
      );

      expect(tree.map((node) => node.name)).toStrictEqual([
        "MainModule",
        "ConfigModule",
      ]);
    });

    it("reports each module's imports by name, in the container's order", async () => {
      mockApplicationContext();
      containerModules = [
        ["MainModule", ["LeafModule", "SharedModule"]],
        ["LeafModule", ["SharedModule"]],
        ["SharedModule", []],
      ];

      const tree = await service.exploreProject(
        buildProject("testing/codependix-nestjs-modules.module.ts"),
      );

      expect(
        tree.map((node) => ({ imports: node.imports, name: node.name })),
      ).toStrictEqual([
        { imports: ["LeafModule", "SharedModule"], name: "MainModule" },
        { imports: ["SharedModule"], name: "LeafModule" },
        { imports: [], name: "SharedModule" },
      ]);
    });

    it("leaves NestJS's own InternalCoreModule out of the graph and its imports", async () => {
      mockApplicationContext();
      containerModules = [
        ["InternalCoreModule", []],
        ["MainModule", ["InternalCoreModule"]],
      ];

      const tree = await service.exploreProject(
        buildProject("testing/codependix-nestjs-modules.module.ts"),
      );

      expect(tree).toMatchObject([
        {
          declaringFile: "testing/codependix-nestjs-modules.module.ts",
          imports: [],
          name: "MainModule",
        },
      ]);
    });

    it("leaves an ignored module out of every other module's imports", async () => {
      mockApplicationContext();
      containerModules = [
        [
          "MainModule",
          ["ConfigHostModule", "ConfigLoadedModule", "LeafModule"],
        ],
        ["ConfigHostModule", []],
        ["ConfigLoadedModule", []],
        ["LeafModule", []],
      ];

      const tree = await service.exploreProject(
        buildProject("testing/codependix-nestjs-modules.module.ts"),
      );

      expect(tree.map((node) => node.name)).toStrictEqual([
        "MainModule",
        "LeafModule",
      ]);
      expect(tree[0]?.imports).toStrictEqual(["LeafModule"]);
    });
  });
});
