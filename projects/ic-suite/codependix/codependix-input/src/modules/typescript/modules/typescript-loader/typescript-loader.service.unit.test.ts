import nodeModule from "node:module";
import path from "node:path";
import { setTimeout } from "node:timers/promises";

import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { createTemporaryDirectory, writeFileTree } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { TypescriptProjectService } from "../typescript-project/typescript-project.service";

import { InertFactoriesService } from "./modules/inert-factories/inert-factories.service";
import { TypescriptCompilerService } from "./modules/typescript-compiler/typescript-compiler.service";
import { TypescriptLoaderService } from "./typescript-loader.service";

import type { TypescriptProject } from "../../typescript.types";

/** A decorator, and a class whose constructor it reads the type of. */
const DECORATED = `import { Dependency } from "./dependency";

Reflect.metadata ??= () => () => undefined;
const Marked = (target: object): void => { (target as { marked: boolean }).marked = true; };

@Marked
export class Decorated {
  constructor(readonly dependency: Dependency) {}
}
`;

const DEPENDENCY = "export class Dependency {}\n";

/** Vitest leaves an installed file to Node, so all it leads to meets the hooks. */
const ENTRY = "node_modules/entry/index.mjs";

const ENTRY_SOURCE = 'export * from "../../decorated.ts";\n';

/** How long a test may take that compiles a program, in milliseconds. */
const PROGRAM_TIMEOUT = 60_000;

describe(TypescriptLoaderService, () => {
  let service: TypescriptLoaderService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(TypescriptLoaderService, {
      providers: [
        InertFactoriesService,
        TypescriptCompilerService,
        TypescriptProjectService,
      ],
    }));
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  /** Writes a project and imports its entry. */
  async function load(
    files: Record<string, string>,
    tsconfig?: object,
    onRejection: (reason: unknown) => void = vi.fn<(reason: unknown) => void>(),
  ): Promise<Record<string, unknown>> {
    const root = createTemporaryDirectory("codependix-loader");

    writeFileTree(root, {
      [ENTRY]: ENTRY_SOURCE,
      ...files,
      ...(tsconfig === undefined
        ? {}
        : { "tsconfig.json": JSON.stringify(tsconfig) }),
    });

    return service.loadProject(
      describeProject(root),
      async (importFile) => importFile(path.join(root, ENTRY)),
      onRejection,
    );
  }

  /** The project of a folder. */
  function describeProject(root: string): TypescriptProject {
    return {
      absoluteRoot: root,
      name: "example",
      tsconfigPath: path.join(root, "tsconfig.json"),
    };
  }

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(TypescriptLoaderService, {
      mocks: [InertFactoriesService, TypescriptCompilerService],
    });

    expect(instance).toBeInstanceOf(TypescriptLoaderService);
  });

  it.each([
    ["an ES module", { "package.json": '{ "type": "module" }' }],
    ["CommonJS", { "package.json": "{}" }],
  ])("imports decorated classes of %s package", async (_kind, manifest) => {
    expect.hasAssertions();

    const loaded = await load(
      { ...manifest, "decorated.ts": DECORATED, "dependency.ts": DEPENDENCY },
      { compilerOptions: { verbatimModuleSyntax: false } },
    );

    expect(loaded["Decorated"]).toHaveProperty("marked", true);
  });

  it("imports a project that has no TypeScript configuration", async () => {
    expect.hasAssertions();

    const loaded = await load({
      "decorated.ts": DECORATED,
      "dependency.ts": DEPENDENCY,
    });

    expect(loaded["Decorated"]).toHaveProperty("marked", true);
  });

  it("follows path aliases, and keeps to the extension that names the kind", async () => {
    expect.hasAssertions();

    const loaded = await load(
      {
        "decorated.ts":
          'export { common } from "@alias/common.cjs";\nexport { esm } from "./esm.mjs";\nexport { join } from "node:path";\nexport { installed } from "installed";\n',
        "esm.mts": "export const esm: string = import.meta.url;\n",
        "library/common.cts": "export const common = typeof require;\n",
        "node_modules/installed/index.js": "exports.installed = 1;\n",
        "node_modules/installed/package.json": '{ "name": "installed" }',
        "package.json": '{ "type": "module" }',
      },
      {
        compilerOptions: {
          paths: { "@alias/*": ["./library/*"] },
          verbatimModuleSyntax: true,
        },
      },
    );

    expect(loaded).toMatchObject({
      common: "function",
      installed: 1,
      join: path.join,
    });
    expect(loaded["esm"]).toMatch(/esm\.mts$/u);
  });

  it("imports by file URL on Windows, which takes no bare path", async () => {
    expect.hasAssertions();
    vi.spyOn(process, "platform", "get").mockReturnValue("win32");

    const loaded = await load({ "decorated.ts": "export const value = 1;\n" });

    expect(loaded).toHaveProperty("value", 1);
  });

  it("reads the default export of a file compiled to CommonJS", async () => {
    expect.hasAssertions();

    const loaded = await load({
      "compiled.ts": "export default class Compiled {}\n",
      [ENTRY]: 'export { default } from "../../compiled.ts";\n',
      "package.json": "{}",
    });

    expect(loaded["default"]).toHaveProperty("name", "Compiled");
  });

  it("drops an import of nothing but types from an ES module, as tsc does", async () => {
    expect.hasAssertions();

    const loaded = await load({
      "decorated.ts": `import { Dependency, type Named } from "./index";
import { Installed } from "types-alone";

Reflect.metadata ??= () => () => undefined;
const Marked = (target: object): void => { (target as { marked: boolean }).marked = true; };

@Marked
export class Decorated {
  constructor(readonly dependency: Dependency, readonly named: Named, readonly installed: Installed) {}
}
`,
      "dependency.ts": "export interface Dependency { name: string }\n",
      "index.ts":
        'export { Dependency } from "./dependency";\nexport interface Named { name: string }\n',
      "node_modules/types-alone/index.d.ts":
        "export interface Installed { name: string }\n",
      "node_modules/types-alone/package.json":
        '{ "name": "types-alone", "types": "index.d.ts" }',
      "package.json": '{ "type": "module" }',
    });

    expect(loaded["Decorated"]).toHaveProperty("marked", true);
  });

  it("reports an ES module that cannot be linked at all", async () => {
    await expect(
      load({
        "decorated.ts": 'export { missing } from "./dependency";\n',
        "dependency.ts": DEPENDENCY,
        "package.json": '{ "type": "module" }',
      }),
    ).rejects.toThrow("missing");
  });

  it.each(["module", "commonjs"])(
    "imports JavaScript with decorators, and without extensions, of a %s package",
    async (type) => {
      expect.hasAssertions();

      const loaded = await load({
        "decorated.js": `import { dependency } from "./dependency";

const Marked = (target) => { target.marked = dependency; };

@Marked
export class Decorated {}
`,
        "dependency.js":
          type === "module"
            ? "export const dependency = 1;\n"
            : "exports.dependency = 1;\n",
        [ENTRY]: 'export * from "../../decorated.js";\n',
        "package.json": JSON.stringify({ type }),
      });

      expect(loaded["Decorated"]).toHaveProperty("marked", 1);
    },
  );

  it.each(["preserve", "react-native", "react"])(
    "imports a view of a project whose jsx is %s",
    async (jsx) => {
      expect.hasAssertions();

      const loaded = await load(
        {
          "decorated.ts": 'export { view } from "./view";\n',
          "view.tsx": "export const view = () => <p>Hello</p>;\n",
        },
        { compilerOptions: { jsx } },
      );

      expect(loaded["view"]).toBeTypeOf("function");
    },
  );

  it("reads each file's options from the configuration that names it", async () => {
    expect.hasAssertions();

    const loaded = await load(
      {
        "decorated.ts": 'export { aliased } from "@alias/aliased";\n',
        "library/aliased.ts": "export const aliased = 1;\n",
        "tsconfig.lib.json": JSON.stringify({
          compilerOptions: { paths: { "@alias/*": ["./library/*"] } },
          include: ["**/*.ts"],
        }),
        "tsconfig.other.json": JSON.stringify({ include: ["library/*.ts"] }),
      },
      {
        files: [],
        references: [
          { path: "./tsconfig.other.json" },
          { path: "./tsconfig.lib.json" },
        ],
      },
    );

    expect(loaded["aliased"]).toBe(1);
  });

  /** A NestJS whose factories record what they start. */
  const FACTORIES = {
    "node_modules/@nestjs/core/index.js":
      "exports.NestFactory = { create: async (name) => { globalThis.started.push(name); return { listen: async () => {} }; } };\n",
    "node_modules/@nestjs/core/package.json": '{ "name": "@nestjs/core" }',
    "node_modules/nest-commander/index.js":
      "exports.CommandFactory = class { static async run(name) { globalThis.started.push(name); } };\n",
    "node_modules/nest-commander/package.json": '{ "name": "nest-commander" }',
  };

  it.each(["module", "commonjs"])(
    "starts no application of a %s package, whatever a file calls it by",
    async (type) => {
      const started: string[] = [];
      vi.stubGlobal("started", started);

      const loaded = await load({
        ...FACTORIES,
        "decorated.ts": `import { NestFactory as Factory } from "@nestjs/core";
import { CommandFactory } from "nest-commander";

const start = async (): Promise<void> => {
  await Promise.resolve();
  const application = await Factory.create("late");
  await application.listen();
  (globalThis as unknown as { started: string[] }).started.push("listening");
};
void start();
void CommandFactory.run("command");
export const value = 1;
`,
        "package.json": JSON.stringify({ type }),
      });
      await setTimeout(150);

      expect(loaded["value"]).toBe(1);
      expect(started).toStrictEqual([]);
    },
  );

  it("goes past an application awaited at the top level, starting none", async () => {
    const started: string[] = [];
    vi.stubGlobal("started", started);

    const loaded = await load({
      ...FACTORIES,
      "decorated.ts": `import { NestFactory } from "@nestjs/core";

const application = await NestFactory.create("awaited");
await application.listen(application.get("port"));
export const url = \`\${application}\`;
export const routes = [...new application.Router()];
`,
      "package.json": '{ "type": "module" }',
    });

    expect(loaded).toMatchObject({ routes: [], url: "" });
    expect(started).toStrictEqual([]);
  });

  it("leaves the factories to everything but the import", async () => {
    const started: string[] = [];
    vi.stubGlobal("started", started);

    const loaded = await load({
      ...FACTORIES,
      "decorated.ts":
        'import { NestFactory } from "@nestjs/core";\nexport const start = () => NestFactory.create("own");\n',
      "package.json": "{}",
    });
    const { start } = loaded;
    expect.assert(typeof start === "function");
    await Reflect.apply(start, undefined, []);

    expect(started).toStrictEqual(["own"]);
  });

  it.each([
    ["what it runs", 'JSON.parse("");', "Unexpected end of JSON input"],
    [
      "an import it makes as it runs",
      "await import(String('./missing.js'));",
      "missing.js",
    ],
    [
      "a CommonJS file it imports",
      'import "./legacy/index.js";',
      "Unexpected end of JSON input",
    ],
    [
      "a compiled CommonJS file it imports",
      'import "./compiled.cjs";',
      "Unexpected end of JSON input",
    ],
  ])(
    "runs an ES module once, and gives the error of %s",
    async (_kind, statement, message) => {
      const ran: string[] = [];
      vi.stubGlobal("ran", ran);
      const broken = 'globalThis.ran.push("broken");\nJSON.parse("");\n';

      await expect(
        load({
          "compiled.cts": broken.replace("globalThis", "(globalThis as any)"),
          "decorated.ts": `import "./first.js";\n(globalThis as any).ran.push("own");\n${statement}\nexport const value = 1;\n`,
          "first.js": '#!/usr/bin/env node\nglobalThis.ran.push("first");\n',
          "legacy/index.js": broken,
          "legacy/package.json": "{}",
          "package.json": '{ "type": "module" }',
        }),
      ).rejects.toThrow(message);
      expect(new Set(ran).size).toBe(ran.length);
      expect(ran.length).toBeGreaterThan(0);
    },
  );

  it(
    "compiles again when only a finished CommonJS file has run",
    async () => {
      const ran: string[] = [];
      vi.stubGlobal("ran", ran);

      const loaded = await load({
        "common.cts": '(globalThis as any).ran.push("common");\n',
        "decorated.ts":
          'import "./common.cjs";\nimport { Shape } from "./shape.js";\nexport { Shape };\nexport const value = 1;\n',
        "package.json": '{ "type": "module" }',
        "shape.ts": "export interface Shape { side: number }\n",
      });

      expect(loaded["value"]).toBe(1);
      expect(ran).toStrictEqual(["common"]);
    },
    PROGRAM_TIMEOUT,
  );

  it.each([
    ["a CommonJS file", "commonjs", 'import "./library/index";'],
    ["a running ES module", "module", 'await import("./library/index.js");'],
  ])(
    "drops an import of nothing but types from what %s leads to",
    async (_kind, type, statement) => {
      const ran: string[] = [];
      vi.stubGlobal("ran", ran);

      const loaded = await load({
        "decorated.ts": `(globalThis as any).ran.push("own");\n${statement}\nexport const value = 1;\n`,
        "library/index.ts":
          'import { Shape } from "./shape.js";\nexport { Shape };\n(globalThis as any).ran.push("library");\n',
        "library/package.json": '{ "type": "module" }',
        "library/shape.ts": "export interface Shape { side: number }\n",
        "package.json": JSON.stringify({ type }),
      });

      expect(loaded["value"]).toBe(1);
      expect(ran.toSorted()).toStrictEqual(["library", "own"]);
    },
    PROGRAM_TIMEOUT,
  );

  it("tells of a rejection that nothing handles, and reads on", async () => {
    const reasons: unknown[] = [];

    const loaded = await load(
      {
        "decorated.ts":
          'void Promise.reject(new Error("no database"));\nexport const value = 1;\n',
        "package.json": '{ "type": "module" }',
      },
      undefined,
      (reason) => reasons.push(reason),
    );

    expect(loaded["value"]).toBe(1);
    expect(reasons).toStrictEqual([new Error("no database")]);
  });

  it("names the project, the file and the way out when one cannot be loaded", async () => {
    await expect(
      load({
        "decorated.ts": 'throw new Error("cannot load\\nmore");\n',
        "package.json": "{}",
      }),
    ).rejects.toThrow(
      /^Could not load example, at node_modules\/entry\/index\.mjs: cannot load\. Name the project in `exclude`/u,
    );
    await expect(
      service.loadProject(
        describeProject(createTemporaryDirectory("codependix-loader")),
        async () => {
          await Promise.resolve();
          throw new Error("no container");
        },
        vi.fn<(reason: unknown) => void>(),
      ),
    ).rejects.toThrow("Could not load example: no container.");
  });

  it("fails a process that ends while a project is loaded", async () => {
    const write = vi.spyOn(process.stderr, "write").mockReturnValue(true);
    const exitCode = process.exitCode;

    await service.loadProject(
      describeProject(createTemporaryDirectory("codependix-loader")),
      async () => {
        process.listeners("exit").at(-1)?.(0);
        await Promise.resolve();
      },
      vi.fn<(reason: unknown) => void>(),
    );

    expect(write).toHaveBeenCalledWith(
      expect.stringContaining("Stopped while loading example"),
    );
    expect(process.exitCode).toBe(1);

    process.exitCode = exitCode;
  });

  it("says which Node.js loads a project on one that does not", async () => {
    vi.spyOn(
      nodeModule as { registerHooks: unknown },
      "registerHooks",
      "get",
    ).mockReturnValue(undefined);

    await expect(load({ "decorated.ts": DECORATED })).rejects.toThrow(
      "needs Node.js 22.15 or newer",
    );
  });

  it("stops compiling once the import is over, a failed one included", async () => {
    expect.hasAssertions();

    await expect(
      load({ "decorated.ts": 'throw new Error("cannot load");\n' }),
    ).rejects.toThrow("cannot load");

    const root = createTemporaryDirectory("codependix-loader");
    writeFileTree(root, { "decorated.ts": DECORATED, [ENTRY]: ENTRY_SOURCE });

    await expect(import(path.join(root, ENTRY))).rejects.toThrow(
      /Invalid or unexpected token|Unexpected|not supported/u,
    );
  });
});
