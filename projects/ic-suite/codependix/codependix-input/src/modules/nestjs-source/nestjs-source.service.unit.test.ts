import path from "node:path";

import { beforeEach, describe, expect, it } from "vitest";

import { createTemporaryDirectory, writeFileTree } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ProjectFilesService } from "../project-files/project-files.service";

import { ApplicationStartError } from "./nestjs-source.constants";
import { NestjsSourceService } from "./nestjs-source.service";

import type { ModuleSource } from "./nestjs-source.types";

/** A manifest that depends on NestJS. */
const NESTJS_MANIFEST = JSON.stringify({
  dependencies: { "@nestjs/core": "*" },
});

/** A file declaring one module. */
const moduleFile = (name: string): string =>
  `import { Module } from "@nestjs/common";\n@Module({})\nexport class ${name} {}\n`;

describe(NestjsSourceService, () => {
  let root: string;
  let service: NestjsSourceService;

  beforeEach(async () => {
    root = createTemporaryDirectory("codependix-nestjs-source");
    ({ instance: service } = await buildTestingModule(NestjsSourceService, {
      providers: [ProjectFilesService],
    }));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(NestjsSourceService, {
      mocks: [ProjectFilesService],
    });

    expect(instance).toBeInstanceOf(NestjsSourceService);
  });

  describe("isNestjsProject", () => {
    /** Whether a project of a workspace is a NestJS one, untagged by default. */
    function detect(
      files: Record<string, string>,
      projectDetection: "contents" | "tags" = "contents",
      tags: string[] = [],
    ): boolean {
      writeFileTree(root, files);

      return service.isNestjsProject(
        { absoluteRoot: path.join(root, "packages/web"), name: "web", tags },
        { projectDetection, workingDirectory: root },
      );
    }

    it("takes a tagged project, whatever it contains and however projects are detected", () => {
      expect(detect({}, "tags", ["framework:nestjs"])).toBe(true);
      expect(detect({}, "contents", ["framework:nestjs"])).toBe(true);
    });

    it("reads no file when tags alone count", () => {
      expect(
        detect({ "packages/web/package.json": NESTJS_MANIFEST }, "tags"),
      ).toBe(false);
    });

    it("takes a project whose own manifest lists NestJS", () => {
      const files = {
        "packages/web/package.json": JSON.stringify({
          devDependencies: { "@nestjs/common": "*" },
        }),
      };

      expect(detect(files)).toBe(true);
      // Remembered, so a project is read once in a run.
      expect(detect({ "packages/web/package.json": "{}" })).toBe(true);
    });

    it.each([
      ["imports it", 'import { Get } from "@nestjs/common";', true],
      ["requires it", 'const { Get } = require("@nestjs/common");', true],
      ["imports none", 'import { x } from "nestjs";', false],
    ])(
      "asks of a project under a root manifest listing NestJS whether its source %s",
      (_what, source, expected) => {
        expect(
          detect({
            "package.json": NESTJS_MANIFEST,
            "packages/web/lib/index.ts": source,
          }),
        ).toBe(expected);
      },
    );

    it("counts no test, declaration or built file as source", () => {
      const source = 'import "@nestjs/common";import {} from "@nestjs/common";';

      expect(
        detect({
          "package.json": NESTJS_MANIFEST,
          "packages/web/dist/index.ts": source,
          "packages/web/src/index.d.ts": source,
          "packages/web/src/index.e2e-spec.ts": source,
          "packages/web/src/index.test.ts": source,
        }),
      ).toBe(false);
    });

    it("looks no higher than the workspace's root", () => {
      expect(
        service.isNestjsProject(
          { absoluteRoot: "/", name: "root", tags: [] },
          { projectDetection: "contents", workingDirectory: root },
        ),
      ).toBe(false);
      expect(
        detect({
          "package.json": "{",
          "packages/web/index.ts": 'import {} from "@nestjs/common";',
        }),
      ).toBe(false);
    });
  });

  describe("listModuleFiles", () => {
    /** The modules of a project's files, by path from its folder. */
    function list(
      files: Record<string, string>,
      project: Partial<ModuleSource> = {},
    ): Record<string, readonly string[]> {
      writeFileTree(root, files);

      const found = service.listModuleFiles({
        absoluteRoot: root,
        name: "web",
        rootModuleFile: undefined,
        sourceFolder: undefined,
        ...project,
      });

      return Object.fromEntries(
        found.map(({ fileName, moduleNames }) => [
          path.relative(root, fileName),
          moduleNames,
        ]),
      );
    }

    it("finds decorated classes, whatever their file and they are named", () => {
      expect(
        list({
          "lib/outside.ts": moduleFile("OutsideModule"),
          "src/anonymous.ts":
            'import * as nest from "@nestjs/common";\n@nest.Module({})\nexport default class {}\n',
          "src/renamed.ts":
            'import { Global, Module as M } from "@nestjs/common";\n@Global()\n@M({})\nexport class Users {}\nexport class Plain {}\n',
          "src/service.ts":
            'import nest, { Injectable } from "@nestjs/common";\nimport "@nestjs/common";\nimport "reflect-metadata";\n@Injectable()\nexport class Service {}\n@sealed\nclass Sealed {}\n',
          "src/text.ts": 'export const text = "@Module({})";\n',
          "src/undecorated.module.ts": "export class UndecoratedModule {}\n",
          "src/users.module.ts": moduleFile("UsersModule"),
        }),
      ).toStrictEqual({
        "src/anonymous.ts": ["default"],
        "src/renamed.ts": ["Users"],
        "src/undecorated.module.ts": [],
        "src/users.module.ts": ["UsersModule"],
      });
    });

    it("reads the whole project where it has no src, and only a folder that is named", () => {
      const files = {
        "app/a.ts": moduleFile("A"),
        "lib/b.ts": moduleFile("B"),
      };

      expect(list(files)).toStrictEqual({
        "app/a.ts": ["A"],
        "lib/b.ts": ["B"],
      });
      expect(list(files, { sourceFolder: "lib" })).toStrictEqual({
        "lib/b.ts": ["B"],
      });
      expect(list(files, { sourceFolder: "src" })).toStrictEqual({});
    });

    it("refuses a library's file that starts an application, and skips an application's", () => {
      const files = {
        "src/app.ts": moduleFile("App"),
        "src/main.ts": `${moduleFile("Main")}NestFactory.create(Main);\n`,
      };

      expect(() => list(files)).toThrow(ApplicationStartError);
      expect(
        list(files, { rootModuleFile: path.join(root, "src/app.ts") }),
      ).toStrictEqual({
        "src/app.ts": ["App"],
      });
      expect(
        list(files, { rootModuleFile: path.join(root, "src/main.ts") }),
      ).toStrictEqual({
        "src/app.ts": ["App"],
        "src/main.ts": ["Main"],
      });
    });
  });
});
