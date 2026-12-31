import { writeFileSync } from "node:fs";
import path from "node:path";

import { beforeAll, describe, expect, it, vi } from "vitest";

import { LoggerService } from "@codebase/observability";
import { useTemporaryDirectory, writeFileTree } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { RUN_MODULES } from "../../../../../../../testing/modules";
import { CallablesService } from "../../../../../callables/callables.service";
import { ProgramService } from "../../../../../program/program.service";
import { WorkspaceService } from "../../../../../workspace/workspace.service";

import { PackageExportsService } from "./package-exports.service";

import type { CallableId } from "@callidescope/interface";
/** The `exports` of the package fixture: a condition map, subpaths, a pattern. */
const EXPORTS = {
  ".": { default: "./src/index.ts", types: "./src/index.ts" },
  "./features/*": "./src/features/*.ts",
  "./features/internal/*": null,
  "./features/switched-off": null,
  // Node ignores a key with two `*`, and fills every `*` of a target alike.
  "./copies/*": "./src/copies/*/*.ts",
  "./ignored/**": "./src/ignored/*.ts",
  "./loose": "./loose.ts",
  "./missing": "./src/missing.ts",
  "./nothing": null,
  "./package.json": "./package.json",
  "./script": "./src/script.ts",
  "./testing": ["./testing/index.ts"],
};

/** The sources of the package fixture. */
const SOURCES = {
  "src/barrel.ts": `
    import { other } from "../../other/src/index";

    export class Base {
      public inherited(): void {}
      public overridden(): void {}
    }

    export class Service extends Base {
      #secret = 1;
      constructor() { super(); }
      static create(): void {}
      get value(): number { return this.#secret; }
      set value(next: number) { this.#secret = next; }
      public handle = (): void => {};
      public override overridden(): void {}
      public run(): void { this.hidden(); }
      private hidden(): void {}
      protected guarded(): void {}
      #closed(): void {}
    }

    export { other };
  `,
  // Shapes that hold nothing callable, beside the few that do.
  "loose.ts": "export function loose(): void {}",
  "src/copies/same/other.ts": "export function mismatched(): void {}",
  "src/copies/same/same.ts": "export function copy(): void {}",
  "src/edges.ts": `
    import { Root } from "./root";
    export { helper as again } from "./values";
    export { absent } from "./values";

    declare const Factory: new () => object;
    export class FromFactory extends Factory {}
    export class Child extends Root { declare label: string; }
    export declare const ambient: number;
    export namespace grouped { export function inside(): void {} }
    export const spread = { ...{}, missing, unresolved: nothing };
  `,
  "src/features/internal/secret.ts": "export function secret(): void {}",
  "src/features/nested/deep.ts": "export function deep(): void {}",
  "src/features/switched-off.ts": "export function switchedOff(): void {}",
  "src/hidden.ts": "export function hidden(): void {}",
  "src/ignored/unreachable.ts": "export function unreachable(): void {}",
  "src/index.ts": `
    import { helper, shorthand } from "./values";

    export * from "./barrel";
    export * from "./edges";
    export * as tools from "./tools";
    export { renamed as alias } from "./values";
    export const arrow = (): void => {};
    export const wrapped = (function (): void {}) satisfies () => void;
    export const table = {
      nested: { method(): void {} },
      property: (): void => {},
      shorthand,
      pointer: helper,
      count: 1,
    } as const;
    export const Anonymous = class { public made(): void {} };
    export default (): void => {};
  `,
  "src/root.ts": "export class Root { public rooted(): void {} }",
  "src/script.ts": "function script(): void {}",
  "src/support.ts": "export function supported(): void {}",
  "src/tools.ts": "export function tool(): void {}",
  "src/values.ts": `
    export function helper(): void {}
    export function shorthand(): void {}
    export function renamed(): void {}
    export function called(): void { renamed(); }
  `,
  "testing/index.ts": `export { supported } from "../src/support";`,
};

/** Writes one project of the fixture workspace. */
function writeProject(args: {
  manifest: Record<string, unknown> | undefined;
  name: string;
  sources: Record<string, string>;
  workspaceRoot: string;
}): void {
  writeFileTree(path.join(args.workspaceRoot, "packages", args.name), {
    ...(args.manifest === undefined
      ? {}
      : { "package.json": JSON.stringify(args.manifest) }),
    "tsconfig.json": JSON.stringify({
      compilerOptions: { noLib: true, target: "es2022" },
      include: ["src/**/*.ts", "testing/**/*.ts"],
    }),
    ...args.sources,
  });
}

describe(`${PackageExportsService.name} (integration)`, () => {
  const getRoot = useTemporaryDirectory("callidescope-exports");
  let exported: string[];
  let collectExports: () => ReadonlySet<CallableId>;
  const warnings: unknown[] = [];

  beforeAll(async () => {
    const workspaceRoot = getRoot();

    writeProject({
      manifest: { exports: EXPORTS },
      name: "example",
      sources: SOURCES,
      workspaceRoot,
    });
    writeProject({
      manifest: { main: "src/index.ts" },
      name: "other",
      sources: { "src/index.ts": "export function other(): void {}" },
      workspaceRoot,
    });
    writeProject({
      manifest: undefined,
      name: "bare",
      sources: { "src/index.ts": "export function bare(): void {}" },
      workspaceRoot,
    });

    const { instance, module } = await buildTestingModule(
      PackageExportsService,
      {
        imports: [...RUN_MODULES],
      },
    );
    const workspace = module.get(WorkspaceService, { strict: false });
    const projects = workspace.discoverProjects({
      directories: [],
      projectTsconfigPath: "tsconfig.json",
      workspaceRoot,
    });
    const programSet = module
      .get(ProgramService, { strict: false })
      .buildPrograms({
        startingProjects: projects,
        workspaceProjects: projects,
        workspaceRoot,
      });
    const collection = module.get(CallablesService, { strict: false }).collect({
      fileFilter: { isExcluded: () => false },
      includeTests: false,
      includeTestsByProject: new Map(),
      ownerByFilePath: programSet.ownerByFilePath,
      testFolders: ["testing"],
      workspaceRoot,
    });
    vi.spyOn(LoggerService.prototype, "warn").mockImplementation(
      (_message, _context, metadata) => {
        warnings.push(metadata);
      },
    );

    collectExports = (): ReadonlySet<CallableId> =>
      instance.collect({ callablesById: collection.byId, workspaceRoot });
    const ids = collectExports();

    exported = [...ids]
      .map((id) => collection.byId.get(id)?.node.displayName ?? id)
      .toSorted((first, second) => first.localeCompare(second));
  });

  it("lists every callable the package hands out, and nothing else", () => {
    expect(exported).toStrictEqual(
      [
        "arrow",
        "wrapped",
        "Base.inherited",
        "Base.overridden",
        "deep",
        "helper",
        "inside",
        "made",
        "method",
        "property",
        "renamed",
        "Root.rooted",
        "Service.create",
        "Service.get value",
        "Service.handle",
        "Service.overridden",
        "Service.run",
        "Service.set value",
        "shorthand",
        "supported",
        "tool",
        "copy",
        "default",
      ].toSorted((first, second) => first.localeCompare(second)),
    );
  });

  it("names the project whose manifest cannot be read", () => {
    writeFileSync(path.join(getRoot(), "packages/example/package.json"), "{");

    expect(() => collectExports()).toThrow(
      /^Could not read packages\/example\/package\.json: /,
    );
  });

  it("warns about a file it names that the tsconfig leaves out", () => {
    expect(warnings).toStrictEqual([
      { file: "loose.ts", projectName: path.join("packages", "example") },
    ]);
  });
});
