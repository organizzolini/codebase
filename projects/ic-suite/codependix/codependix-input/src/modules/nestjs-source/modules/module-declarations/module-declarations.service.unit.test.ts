import path from "node:path";

import { beforeEach, describe, expect, it } from "vitest";

import { createTemporaryDirectory, writeFileTree } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { TypescriptModule } from "../../../typescript/typescript.module";
import { TypescriptService } from "../../../typescript/typescript.service";

import { ModuleDeclarationsService } from "./module-declarations.service";

describe(ModuleDeclarationsService, () => {
  let root: string;
  let service: ModuleDeclarationsService;
  let typescriptService: TypescriptService;

  beforeEach(async () => {
    root = createTemporaryDirectory("codependix-module-declarations");
    const built = await buildTestingModule(ModuleDeclarationsService, {
      imports: [TypescriptModule],
    });
    service = built.instance;
    typescriptService = built.module.get(TypescriptService);
  });

  /** The modules of one file of a project. */
  function find(
    files: Record<string, string>,
    fileName = "application.ts",
  ): string[] {
    writeFileTree(root, files);

    return service.findModules(
      path.join(root, fileName),
      typescriptService.readOptions({
        absoluteRoot: root,
        name: "web",
        tsconfigPath: path.join(root, "tsconfig.json"),
      }),
    );
  }

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ModuleDeclarationsService, {
      mocks: [TypescriptService],
    });

    expect(instance).toBeInstanceOf(ModuleDeclarationsService);
  });

  it.each([
    ["a name of its own", 'import { Module as M } from "@nestjs/common";', "M"],
    ["a namespace", 'import * as nest from "@nestjs/common";', "nest.Module"],
    ["the default import", 'import nest from "@nestjs/common";', "nest.Module"],
    [
      "a required name",
      'const { Module: M, ...others } = require("@nestjs/common");',
      "M",
    ],
    [
      "a required package",
      'const nest = require("@nestjs/common");',
      "nest.Module",
    ],
  ])("knows @Module by %s", (_what, statement, decorator) => {
    expect(
      find({
        "application.ts": `${statement}\nconst other = 1;\n@${decorator}({})\nexport class Application {}\nexport class Plain {}\n`,
      }),
    ).toStrictEqual(["Application"]);
  });

  it("takes no other decorator for a module", () => {
    expect(
      find({
        "application.ts": `import { Injectable, Module } from "@nestjs/common";
import { Entity } from "typeorm";
import { Marked } from "./marked";
import "reflect-metadata";
const [first] = [Module];
@Injectable()
export class Service {}
@Entity()
export class User {}
@Marked()
export class Thing {}
@Unknown()
export class Lost {}
@sealed
export class Sealed {}
`,
        "marked.ts":
          "export * as names from './names';\nexport const Marked = () => () => undefined;\n",
      }),
    ).toStrictEqual([]);
  });

  it("follows a decorator of the project's own to the @Module it calls", () => {
    expect(
      find({
        "application.ts": `import { Module } from "@nestjs/common";
import Fallback, { Feature } from "@decorators/index";
import * as decorators from "./decorators/index";

function Local(): ClassDecorator { return Module({}); }
@Local()
export class First {}
@Feature({})
export class Second {}
@decorators.Renamed({})
export class Third {}
@Fallback()
export default class {}
`,
        "decorators/feature.ts": `import { applyDecorators, Module } from "@nestjs/common";
export const Feature = (metadata) => applyDecorators(Module(metadata));
`,
        "decorators/index.ts": `import { Feature } from "./feature";
export * from "./feature";
export { Feature as Renamed } from "./feature";
export default () => Feature({});
`,
        "tsconfig.json": JSON.stringify({
          compilerOptions: { paths: { "@decorators/*": ["./decorators/*"] } },
        }),
      }),
    ).toStrictEqual(["First", "Second", "Third", "default"]);
  });

  it("ends on decorators that call each other", () => {
    expect(
      find({
        "application.ts":
          "const a = () => b();\nconst b = () => a();\nexport { a as c };\n@c()\nexport class Application {}\n",
      }),
    ).toStrictEqual([]);
  });

  it("reads no file without a decorator as source", () => {
    expect(
      find({ "application.ts": 'export const text = "@Module({})";\n' }),
    ).toStrictEqual([]);
  });
});
