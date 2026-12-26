import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { ModuleGraphService } from "./module-graph.service";

import type { NestjsExploredModule } from "../nestjs-project/nestjs-project.types";
import type { Type } from "@nestjs/common";

/** Builds an explored module with sensible defaults for a test. */
function buildNode(
  name: string,
  imports: string[] = [],
  declaringFile?: string,
): NestjsExploredModule {
  return { declaringFile, imports, name };
}

describe(ModuleGraphService, () => {
  let service: ModuleGraphService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(ModuleGraphService));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ModuleGraphService);

    expect(instance).toBeInstanceOf(ModuleGraphService);
  });

  describe("buildGraph", () => {
    it("names every module in the tree", () => {
      const graph = service.buildGraph(
        [buildNode("MainModule", ["LoggerModule"]), buildNode("LoggerModule")],
        "caelundas",
      );

      expect(graph.nodes).toStrictEqual([
        { declaringFile: "", name: "LoggerModule" },
        { declaringFile: "", name: "MainModule" },
      ]);
      expect(graph.projectName).toBe("caelundas");
    });

    it("carries the declaring file on each module node", () => {
      const graph = service.buildGraph(
        [
          buildNode("MainModule", ["LoggerModule"], "src/main.module.ts"),
          buildNode("LoggerModule", [], "src/modules/logger/logger.module.ts"),
        ],
        "caelundas",
      );

      expect(graph.nodes).toStrictEqual([
        {
          declaringFile: "src/modules/logger/logger.module.ts",
          name: "LoggerModule",
        },
        { declaringFile: "src/main.module.ts", name: "MainModule" },
      ]);
    });

    it("keeps two same-named classes in different declaring files as distinct nodes", () => {
      const graph = service.buildGraph(
        [
          buildNode("UserModule", [], "packages/auth/src/user.module.ts"),
          buildNode("UserModule", [], "packages/billing/src/user.module.ts"),
        ],
        "caelundas",
      );

      expect(graph.nodes).toStrictEqual([
        {
          declaringFile: "packages/auth/src/user.module.ts",
          name: "UserModule",
        },
        {
          declaringFile: "packages/billing/src/user.module.ts",
          name: "UserModule",
        },
      ]);
    });

    it("draws an edge for every import", () => {
      const graph = service.buildGraph(
        [buildNode("MainModule", ["LoggerModule"]), buildNode("LoggerModule")],
        "caelundas",
      );

      expect(graph.edges).toStrictEqual([
        { source: "MainModule", target: "LoggerModule" },
      ]);
    });

    it("sorts edges by source then target", () => {
      const graph = service.buildGraph(
        [
          buildNode("MainModule", ["LoggerModule", "ConfigurationModule"]),
          buildNode("LoggerModule"),
          buildNode("ConfigurationModule"),
        ],
        "caelundas",
      );

      expect(graph.edges).toStrictEqual([
        { source: "MainModule", target: "ConfigurationModule" },
        { source: "MainModule", target: "LoggerModule" },
      ]);
    });

    it("names a module with no drawn edge as isolated", () => {
      const graph = service.buildGraph(
        [
          buildNode("MainModule", ["LoggerModule"]),
          buildNode("LoggerModule"),
          buildNode("OrphanModule"),
        ],
        "caelundas",
      );

      expect(graph.isolatedModuleNames).toStrictEqual(["OrphanModule"]);
    });

    it("does not treat a module imported by everything as ambient below the minimum size", () => {
      const graph = service.buildGraph(
        [
          buildNode("MainModule", ["SharedModule"]),
          buildNode("OtherModule", ["SharedModule"]),
          buildNode("SharedModule"),
        ],
        "caelundas",
      );

      expect(graph.ambientModuleNames).toStrictEqual([]);
      expect(graph.edges).toStrictEqual([
        { source: "MainModule", target: "SharedModule" },
        { source: "OtherModule", target: "SharedModule" },
      ]);
    });

    it("does not treat a module imported by only some others as ambient", () => {
      const graph = service.buildGraph(
        [
          buildNode("MainModule", ["GlobalModule", "SecondModule"]),
          buildNode("FirstModule", ["GlobalModule"]),
          buildNode("SecondModule", ["GlobalModule"]),
          buildNode("ThirdModule", ["GlobalModule"]),
          buildNode("GlobalModule"),
        ],
        "caelundas",
      );

      expect(graph.ambientModuleNames).toStrictEqual(["GlobalModule"]);
      expect(graph.edges).toStrictEqual([
        { source: "MainModule", target: "SecondModule" },
      ]);
    });

    it("treats a module imported by every other module as ambient", () => {
      const graph = service.buildGraph(
        [
          buildNode("MainModule", ["GlobalModule"]),
          buildNode("FirstModule", ["GlobalModule"]),
          buildNode("SecondModule", ["GlobalModule"]),
          buildNode("GlobalModule"),
        ],
        "caelundas",
      );

      expect(graph.ambientModuleNames).toStrictEqual(["GlobalModule"]);
    });

    it("leaves an ambient module's inbound edges out of the drawn edges", () => {
      const graph = service.buildGraph(
        [
          buildNode("MainModule", ["GlobalModule"]),
          buildNode("FirstModule", ["GlobalModule"]),
          buildNode("SecondModule", ["GlobalModule"]),
          buildNode("GlobalModule"),
        ],
        "caelundas",
      );

      expect(graph.edges).toStrictEqual([]);
    });
  });

  describe("deriveModuleFolder", () => {
    it("derives the folder containing the declaring file", () => {
      expect(
        service.deriveModuleFolder({
          declaringFile: "src/modules/catalog/catalog.module.ts",
          name: "CatalogModule",
        }),
      ).toBe("src/modules/catalog");
    });

    it("handles a root-level declaring file", () => {
      expect(
        service.deriveModuleFolder({
          declaringFile: "src/main.module.ts",
          name: "MainModule",
        }),
      ).toBe("src");
    });

    it("handles an empty declaring file", () => {
      expect(
        service.deriveModuleFolder({
          declaringFile: "",
          name: "DynamicModule",
        }),
      ).toBe(".");
    });
  });

  describe("two classes of one name", () => {
    it("counts each class's importers on its own", () => {
      const newClass = (): Type<unknown> =>
        class {
          readonly isModule = true;
        };
      const [First, Second] = [newClass(), newClass()] as const;
      const module = (
        name: string,
        moduleClass: Type<unknown>,
        importedClasses: Type<unknown>[] = [],
      ): NestjsExploredModule => ({
        importedClasses,
        imports: importedClasses.map(() => "SharedModule"),
        moduleClass,
        name,
      });
      const [A, B, C, D] = [
        newClass(),
        newClass(),
        newClass(),
        newClass(),
      ] as const;

      const graph = new ModuleGraphService().buildGraph(
        [
          module("SharedModule", First),
          module("SharedModule", Second),
          module("AModule", A, [First]),
          module("BModule", B, [First]),
          module("CModule", C, [Second]),
          module("DModule", D, [Second, First]),
        ],
        "app",
      );

      expect(graph.ambientModuleNames).toStrictEqual([]);
      expect(graph.edges).toHaveLength(5);
    });
  });
});
