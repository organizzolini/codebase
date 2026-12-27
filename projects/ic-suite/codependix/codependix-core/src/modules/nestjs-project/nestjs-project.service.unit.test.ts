import path from "node:path";

import { ProjectFilesService, TypescriptService } from "@codependix/input";
import { createMock } from "@golevelup/ts-vitest";
import { ModulesContainer, NestFactory } from "@nestjs/core";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { MainModule } from "../../../testing/codependix-nestjs-modules.module";

import { NestjsProjectService } from "./nestjs-project.service";

import type { NestjsProject } from "./nestjs-project.types";
import type { BuiltTestingModule } from "@codebase/testing/nestjs";
import type { INestApplicationContext } from "@nestjs/common";

/** Imports a module file as the test runner compiles it. */
const LOADER = {
  provide: TypescriptService,
  useValue: {
    importFile: async ({ fileName }: { fileName: string }): Promise<unknown> =>
      import(fileName),
  },
};

/** Paths the mocked workspace reports as existing. */
const existingPaths = new Set<string>();

/** Entries the mocked workspace reports beneath a directory, by basename. */
const workspaceEntries = new Map<string, string[]>();

/** Entry names the mocked workspace reports as files rather than directories. */
const workspaceFileEntries = new Set<string>();

/** The part of a NestJS `Module` the explorer reads. */
interface ContainerModule {
  readonly imports: Set<ContainerModule>;
  readonly name: string;
}

/** Mocked container modules, in registration order, with their imports. */
let containerModules: [name: string, imports: string[]][] = [];

/** Root modules the mocked container was built from, in call order. */
const exploredRootModules: unknown[] = [];

vi.mock("node:fs", async (importOriginal) => {
  const importedModule = await importOriginal();
  const module =
    typeof importedModule === "object" && importedModule !== null
      ? importedModule
      : {};

  return {
    ...module,
    existsSync: vi.fn<(target: string) => boolean>((target: string) =>
      existingPaths.has(target),
    ),
    readdirSync: vi.fn<
      (target: string) => { isDirectory: () => boolean; name: string }[]
    >((target: string) =>
      (workspaceEntries.get(path.basename(target)) ?? []).map((name) => ({
        isDirectory: () => !workspaceFileEntries.has(name),
        name,
      })),
    ),
  };
});

/** Builds a project graph node with the given tags. */
/** One discovered project, as `codependix-nx-projects` hands it over. */
function buildTaggedProject(
  name: string,
  tags: string[],
): { absoluteRoot: string; name: string; tags: string[] } {
  return { absoluteRoot: `/workspace/packages/${name}`, name, tags };
}

describe(NestjsProjectService, () => {
  let logger: BuiltTestingModule<unknown>["logger"];
  let service: NestjsProjectService;

  beforeAll(async () => {
    ({ instance: service, logger } = await buildTestingModule(
      NestjsProjectService,
      { providers: [LOADER, ProjectFilesService] },
    ));
  });

  beforeEach(() => {
    existingPaths.clear();
    workspaceEntries.clear();
    workspaceFileEntries.clear();
    containerModules = [];
    exploredRootModules.length = 0;
    vi.clearAllMocks();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(NestjsProjectService, {
      providers: [LOADER, ProjectFilesService],
    });

    expect(instance).toBeInstanceOf(NestjsProjectService);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(NestjsProjectService, {
      providers: [LOADER, ProjectFilesService],
    });
  });

  describe("isNestjsProject", () => {
    it("reports true when a project's tags include framework:nestjs", () => {
      expect(
        service.isNestjsProject(
          buildTaggedProject("caelundas", ["framework:nestjs"]),
        ),
      ).toBe(true);
    });

    it("reports false when a project's tags do not include framework:nestjs", () => {
      expect(
        service.isNestjsProject(
          buildTaggedProject("lexico", ["framework:react"]),
        ),
      ).toBe(false);
    });

    it("reports false for a project carrying no tags at all", () => {
      expect(service.isNestjsProject(buildTaggedProject("unknown", []))).toBe(
        false,
      );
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
          "tsconfig.json",
          {
            export: "CaelundasModule",
            file: "src/caelundas.module.ts",
          },
        ),
      ).toStrictEqual({
        absoluteRoot,
        name: "caelundas",
        nestedRoots: ["/workspace/nested"],
        rootModuleExport: "CaelundasModule",
        rootModuleFile: path.join(absoluteRoot, "src/caelundas.module.ts"),
        tsconfigPath: path.join(absoluteRoot, "tsconfig.json"),
      });
    });

    it("leaves the root module undefined for a project the configuration does not name", () => {
      const project = service.describeProject(
        { absoluteRoot: "/workspace/packages/logging", name: "logger" },
        "tsconfig.json",
      );

      expect(project.rootModuleFile).toBeUndefined();
      expect(project.rootModuleExport).toBeUndefined();
    });
  });

  describe("discoverProjects", () => {
    it("keeps only the projects tagged framework:nestjs", () => {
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
        { nestjsRootModules: {}, projectTsconfigPath: "tsconfig.json" },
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
          nestjsRootModules: {
            caelundas: {
              export: "MainModule",
              file: "src/caelundas.module.ts",
            },
          },
          projectTsconfigPath: "tsconfig.json",
        },
      );

      expect(discovered).toStrictEqual([
        {
          absoluteRoot: "/workspace/packages/logging",
          name: "logger",
          nestedRoots: [],
          rootModuleExport: undefined,
          rootModuleFile: undefined,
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
      vi.spyOn(NestFactory, "createApplicationContext").mockImplementation(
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
        { project: "codependix-nestjs-modules" },
      );
    });

    it("builds the container in preview mode so nothing is instantiated", async () => {
      mockApplicationContext();

      await service.exploreProject(
        buildProject("testing/codependix-nestjs-modules.module.ts"),
      );

      expect(NestFactory.createApplicationContext).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({ preview: true }),
      );
    });

    it("imports a root module file by file URL on Windows, which takes no bare path", async () => {
      mockApplicationContext();
      vi.spyOn(process, "platform", "get").mockReturnValue("win32");
      containerModules = [["MainModule", []]];

      await expect(
        service.exploreProject(
          buildProject("testing/codependix-nestjs-modules.module.ts"),
        ),
      ).resolves.toHaveLength(1);
      expect(exploredRootModules).toHaveLength(1);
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

    /**
     * Mirrors this project's own `module-graph` module folder so the module
     * files the walk finds are real, and the dynamic import that follows
     * resolves.
     */
    function mockPackageTree(): void {
      existingPaths.add(path.join(process.cwd(), "src"));
      existingPaths.add(path.join(process.cwd(), "src/modules"));
      existingPaths.add(path.join(process.cwd(), "src/modules/module-graph"));
      workspaceEntries.set("src", ["modules"]);
      workspaceEntries.set("modules", ["module-graph"]);
      workspaceEntries.set("module-graph", [
        "module-graph.service.ts",
        "module-graph.module.ts",
      ]);
      workspaceFileEntries.add("module-graph.service.ts");
      workspaceFileEntries.add("module-graph.module.ts");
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

    it("keeps the synthetic root's config scaffolding out of the graph", async () => {
      mockApplicationContext();
      existingPaths.add(path.join(process.cwd(), "src"));
      workspaceEntries.set("src", []);
      containerModules = [
        ["SyntheticRootModule", ["ConfigModule"]],
        ["ConfigModule", []],
      ];

      const tree = await service.exploreProject(buildProject(undefined));

      expect(tree).toStrictEqual([]);
    });

    it("finds no modules in a package with no source directory", async () => {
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
