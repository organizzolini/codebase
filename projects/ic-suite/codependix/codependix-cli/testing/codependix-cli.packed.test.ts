import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { createTemporaryDirectory, writeFileTree } from "@codebase/testing";
import {
  findUndeclaredImports,
  usePackedSandbox,
} from "@codebase/testing/end-to-end";

import type { CommandResult } from "@codebase/testing/end-to-end";

const WORKSPACE_ROOT = path.resolve(import.meta.dirname, "../../../../..");

/** The projects `a` → `b` → `c`, as an Nx project graph. */
const PROJECT_GRAPH = {
  dependencies: {
    a: [{ source: "a", target: "b", type: "static" }],
    b: [{ source: "b", target: "c", type: "static" }],
    c: [],
  },
  nodes: Object.fromEntries(
    ["a", "b", "c"].map((name) => [
      name,
      { data: { root: `packages/${name}` }, name, type: "lib" },
    ]),
  ),
};

describe("the packed codependix command", () => {
  const packed = usePackedSandbox({
    binary: "codependix",
    packages: [
      "@codependix/core",
      "@codependix/cli",
      "@codependix/input",
      "@codependix/interface",
      "@codependix/output",
    ],
    workspaceRoot: WORKSPACE_ROOT,
  });

  /** Writes the project graph and a configuration over it; returns the configuration's path. */
  function writeWorkspace(directory: string): string {
    writeFileTree(directory, {
      "codependix-graph.json": JSON.stringify(PROJECT_GRAPH),
      "codependix.config.json": JSON.stringify({
        include: [],
        projectConfigurationPath: "codependix.config.json",
        projectGraph: "codependix-graph.json",
        projectTsconfigPath: "tsconfig.json",
        workspace: {
          nxProjects: {
            json: { path: "nx-projects.json" },
            target: "json",
          },
        },
      }),
    });

    return path.join(directory, "codependix.config.json");
  }

  /** Runs the installed binary from `directory`, which is outside the sandbox. */
  async function codependix(
    directory: string,
    args: readonly string[],
  ): Promise<CommandResult> {
    return packed.run(directory, args);
  }

  it("declares every package its published code imports", () => {
    const undeclared = ["cli", "core", "input", "interface", "output"].flatMap(
      (name) =>
        findUndeclaredImports(
          path.join(packed.directory, "node_modules/@codependix", name),
        ),
    );

    expect(undeclared).toStrictEqual([]);
  });

  it("lists its commands under --help", async () => {
    expect.hasAssertions();

    const result = await packed.command("codependix", ["--help"]).run();

    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain("map");
    expect(result.stdout).toContain("path");
  });

  it("maps a project graph into the JSON file it configures", async () => {
    expect.hasAssertions();

    const directory = createTemporaryDirectory("codependix-packed-map");
    const configuration = writeWorkspace(directory);
    const result = await codependix(directory, [
      "map",
      "--config",
      configuration,
      "--write",
    ]);

    expect(result.exitCode).toBe(0);

    const written = JSON.parse(
      fs.readFileSync(path.join(directory, "nx-projects.json"), "utf8"),
    ) as Record<string, unknown>;

    expect(JSON.stringify(written)).toContain('"c"');
  });

  it("finds the path between two projects", async () => {
    expect.hasAssertions();

    const directory = createTemporaryDirectory("codependix-packed-path");
    const configuration = writeWorkspace(directory);
    const result = await codependix(directory, [
      "path",
      "a",
      "c",
      "--config",
      configuration,
      "--format",
      "markdown",
    ]);

    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain("`a` → `b` → `c`");
  });

  it("types a configuration imported from its interface package", async () => {
    expect.hasAssertions();

    fs.writeFileSync(
      path.join(packed.directory, "consumer.ts"),
      `import type { CodependixConfiguration } from "@codependix/interface";\nexport const configuration: Partial<CodependixConfiguration> = {};\n`,
    );

    const result = await packed
      .command(process.execPath, [
        path.join(WORKSPACE_ROOT, "node_modules/typescript/bin/tsc"),
        "--noEmit",
        "--strict",
        "--module",
        "esnext",
        "--moduleResolution",
        "bundler",
        "consumer.ts",
      ])
      .run();

    expect(result.stdout).toBe("");
    expect(result.exitCode).toBe(0);
  });
});
