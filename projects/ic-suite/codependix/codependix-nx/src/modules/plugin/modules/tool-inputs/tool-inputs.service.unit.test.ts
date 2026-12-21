import { mkdirSync, symlinkSync } from "node:fs";
import path from "node:path";

import { createMock } from "@golevelup/ts-vitest";
import { beforeAll, describe, expect, it } from "vitest";

import { useTemporaryDirectory, writeFileTree } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ToolInputsService } from "./tool-inputs.service";

import type { InferredInput, ToolInputsLogger } from "../../plugin.types";

/** This repository's root, which holds `@codependix/core` as a workspace package. */
const WORKSPACE_ROOT = path.resolve(
  import.meta.dirname,
  "../../../../../../../../..",
);

/** Whether any input glob names a workspace-relative file. */
function isInput(inputs: readonly unknown[], file: string): boolean {
  return inputs.some(
    (input) =>
      typeof input === "string" &&
      path.matchesGlob(file, input.replace("{workspaceRoot}/", "")),
  );
}

/** Links a package into another directory's `node_modules`, as pnpm does. */
function link(args: { from: string; name: string; to: string }): void {
  const linkPath = path.join(args.from, "node_modules", args.name);

  mkdirSync(path.dirname(linkPath), { recursive: true });
  symlinkSync(args.to, linkPath, "dir");
}

/**
 * Writes a consumer that installed the analysis from a registry: a real
 * directory inside `node_modules`, not a link into the workspace.
 */
function writeConsumer(root: string): void {
  writePackage({
    directory: path.join(root, "node_modules/@codependix/core"),
    manifest: {
      dependencies: {
        "@codependix/input": "0.0.6",
        "@codependix/interface": "0.0.6",
        zod: "^4.0.0",
      },
      main: "./src/index.js",
      name: "@codependix/core",
    },
  });
}

/** Writes a package's manifest and an entry file under `src/`. */
function writePackage(args: {
  directory: string;
  manifest: Record<string, unknown>;
}): void {
  writeFileTree(args.directory, {
    "package.json": JSON.stringify(args.manifest),
    "src/index.js": "export {};\n",
  });
}

/**
 * Writes a workspace with two packages the resolver cannot link: one never linked, one misnamed.
 * Neither exports its manifest.
 */
function writeWorkspace(root: string): void {
  const packages = path.join(root, "packages");
  const exportsEntry = { exports: { ".": { default: "./src/index.js" } } };

  writePackage({
    directory: path.join(packages, "core"),
    manifest: {
      dependencies: {
        "@codependix/interface": "workspace:*",
        "@codependix/misnamed": "workspace:*",
        "@codependix/missing": "workspace:*",
        zod: "^4.0.0",
      },
      devDependencies: { "@codebase/observability": "workspace:*" },
      main: "./src/index.js",
      name: "@codependix/core",
    },
  });
  writePackage({
    directory: path.join(packages, "interface"),
    manifest: {
      ...exportsEntry,
      dependencies: { "@codebase/observability": "workspace:*" },
      name: "@codependix/interface",
    },
  });
  writePackage({
    directory: path.join(packages, "logging"),
    manifest: { ...exportsEntry, name: "@codebase/observability" },
  });

  writePackage({
    directory: path.join(packages, "misnamed"),
    manifest: { ...exportsEntry, name: "@codependix/renamed" },
  });
  writeFileTree(packages, { "misnamed/src/package.json": "{" });

  link({
    from: root,
    name: "@codependix/core",
    to: path.join(packages, "core"),
  });
  for (const [from, name, to] of [
    ["core", "@codependix/interface", "interface"],
    ["core", "@codebase/observability", "logging"],
    ["interface", "@codebase/observability", "logging"],
    ["core", "@codependix/misnamed", "misnamed"],
  ] as const) {
    link({
      from: path.join(packages, from),
      name,
      to: path.join(packages, to),
    });
  }
}

describe(ToolInputsService, () => {
  const fixtures = useTemporaryDirectory("plugin-inputs");
  let service: ToolInputsService;
  let workspaceRoot: string;
  let consumerRoot: string;
  let brokenRoot: string;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(ToolInputsService));
    workspaceRoot = path.join(fixtures(), "workspace");
    consumerRoot = path.join(fixtures(), "consumer");
    brokenRoot = path.join(fixtures(), "broken");
    writeWorkspace(workspaceRoot);
    writeConsumer(consumerRoot);
    // Installed, but with an entry that is not there. A fixture with no
    // command line at all cannot be written inside this repository: Node
    // would climb out of it and find the repository's own.
    writeFileTree(brokenRoot, {
      "node_modules/@codependix/core/package.json": JSON.stringify({
        main: "./absent.js",
        name: "@codependix/core",
      }),
    });
  });

  /** Resolves the inputs as a plugin installed at `root` would. */
  function resolveFrom(root: string): {
    inputs: InferredInput[];
    logger: ToolInputsLogger;
  } {
    const logger = createMock<ToolInputsLogger>();
    const inputs = service.resolveToolInputs({
      logger,
      resolveFrom: path.join(root, "index.js"),
      workspaceRoot: root,
    });

    return { inputs, logger };
  }

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ToolInputsService);

    expect(instance).toBeInstanceOf(ToolInputsService);
  });

  it("names the analysis and every workspace package it reaches, each once, in a stable order", () => {
    expect.hasAssertions();

    // `{workspaceRoot}` file globs rather than `{ input, projects }`: Nx's
    // affected computation follows the former and ignores the latter.
    expect(resolveFrom(workspaceRoot).inputs).toStrictEqual(
      ["core", "interface", "logging"].flatMap((name) => [
        `{workspaceRoot}/packages/${name}/package.json`,
        `{workspaceRoot}/packages/${name}/src/**/!(*.test.*|*.spec.*)`,
      ]),
    );
  });

  it("warns naming each package it could not resolve, and keeps the inputs of every package that did", () => {
    expect.hasAssertions();

    const { inputs, logger } = resolveFrom(workspaceRoot);

    expect(logger.warn).toHaveBeenCalledExactlyOnceWith(
      expect.stringContaining("@codependix/misnamed, @codependix/missing"),
    );
    expect(isInput(inputs, "packages/core/src/main.ts")).toBe(true);
    expect(isInput(inputs, "packages/logging/src/index.ts")).toBe(true);
  });

  it("leaves test files out, and leaves every tsconfig to TsconfigInputsService", () => {
    expect.hasAssertions();

    const { inputs } = resolveFrom(workspaceRoot);

    // Matched as Nx's affected computation matches them — one positive glob
    // each, since it ignores negated inputs outright.
    expect(isInput(inputs, "packages/interface/src/a/a.service.ts")).toBe(true);
    expect(isInput(inputs, "tsconfig.json")).toBe(false);
    expect(isInput(inputs, "packages/interface/tsconfig.json")).toBe(false);
    expect(
      isInput(inputs, "packages/interface/src/a/a.service.unit.test.ts"),
    ).toBe(false);
    expect(isInput(inputs, "packages/interface/src/a/a.service.spec.ts")).toBe(
      false,
    );
    expect(isInput(inputs, "packages/interface/testing/mocks.ts")).toBe(false);
  });

  it("names the installed command line and its codependix packages outside the workspace", () => {
    expect.hasAssertions();

    // A workspace that does not contain `@codependix/core` installed it from
    // a registry, so its version — not its files — is what changes.
    const { inputs, logger } = resolveFrom(consumerRoot);

    expect(inputs).toStrictEqual([
      {
        externalDependencies: [
          "@codependix/core",
          "@codependix/input",
          "@codependix/interface",
        ],
      },
    ]);
    expect(logger.warn).not.toHaveBeenCalled();
  });

  it("names nothing rather than throwing when the analysis cannot be found, and says so", () => {
    expect.hasAssertions();

    const { inputs, logger } = resolveFrom(brokenRoot);

    // Inference runs while Nx builds the project graph, where a throw stops
    // every command in the workspace.
    expect(inputs).toStrictEqual([]);
    expect(logger.warn).toHaveBeenCalledWith(
      expect.stringContaining("@codependix/core"),
    );
  });

  it("names nothing rather than throwing when the workspace root cannot be read, and says so", () => {
    expect.hasAssertions();

    const logger = createMock<ToolInputsLogger>();

    expect(
      service.resolveToolInputs({
        logger,
        resolveFrom: path.join(workspaceRoot, "index.js"),
        workspaceRoot: path.join(fixtures(), "absent"),
      }),
    ).toStrictEqual([]);
    expect(logger.warn).toHaveBeenCalledExactlyOnceWith(
      expect.stringContaining("@codependix/core"),
    );
  });

  it("resolves the analysis this plugin itself depends on by default", () => {
    expect.hasAssertions();

    expect(
      service.resolveToolInputs({
        logger: createMock<ToolInputsLogger>(),
        workspaceRoot: WORKSPACE_ROOT,
      }),
    ).toContain(
      "{workspaceRoot}/projects/ic-suite/codependix/codependix-core/package.json",
    );
  });

  it("covers the source of codependix-core, and of the packages it reaches, but not its tests, by default", () => {
    expect.hasAssertions();

    const inputs = service.resolveToolInputs({
      logger: createMock<ToolInputsLogger>(),
      workspaceRoot: WORKSPACE_ROOT,
    });
    const core = "projects/ic-suite/codependix/codependix-core/src/modules";

    expect(isInput(inputs, `${core}/run/run.service.ts`)).toBe(true);
    expect(isInput(inputs, `${core}/run/run.service.unit.test.ts`)).toBe(false);
    expect(
      isInput(
        inputs,
        "projects/ic-suite/codependix/codependix-input/src/index.ts",
      ),
    ).toBe(true);
    expect(
      isInput(
        inputs,
        "projects/ic-suite/codependix/codependix-cli/src/codependix-cli.main.ts",
      ),
    ).toBe(false);
  });
});
