import path from "node:path";

import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { createTemporaryDirectory, writeFileTree } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { TypescriptLoaderService } from "./typescript-loader.service";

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

describe(TypescriptLoaderService, () => {
  let service: TypescriptLoaderService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(TypescriptLoaderService));
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  /** Writes a project and imports its entry. */
  async function load(
    files: Record<string, string>,
    tsconfig?: object,
  ): Promise<Record<string, unknown>> {
    const root = createTemporaryDirectory("codependix-loader");

    writeFileTree(root, {
      [ENTRY]: ENTRY_SOURCE,
      ...files,
      ...(tsconfig === undefined
        ? {}
        : { "tsconfig.json": JSON.stringify(tsconfig) }),
    });

    return service.importFile({
      fileName: path.join(root, ENTRY),
      tsconfigPath: path.join(root, "tsconfig.json"),
    });
  }

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(TypescriptLoaderService, {
      mocks: [],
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
