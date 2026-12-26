import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { createFileTree } from "@codebase/testing";
import {
  findUndeclaredImports,
  usePackedSandbox,
} from "@codebase/testing/end-to-end";

import type { CommandResult } from "@codebase/testing/end-to-end";

const WORKSPACE_ROOT = path.resolve(import.meta.dirname, "../../../../..");

/** A complete project configuration, in JavaScript because JSON cannot spell `undefined`. */
const PROJECT_CONFIGURATION = `export default {
  entryPoints: {
    addresses: [],
    decorators: [],
    includeExports: true,
    includeOrphans: true,
    includeTests: false,
  },
  exclude: [],
  limits: { maximumCallableBreadth: undefined, maximumCallableDepth: 6 },
  write: { markdown: undefined, mermaid: undefined },
};
`;

describe("the packed callidescope command", () => {
  const packed = usePackedSandbox({
    binary: "callidescope",
    packages: [
      "@callidescope/cli",
      "@callidescope/input",
      "@callidescope/interface",
      "@callidescope/core",
      "@callidescope/output",
    ],
    workspaceRoot: WORKSPACE_ROOT,
  });

  /** Writes a workspace of one traceable project; returns the workspace directory. */
  function writeWorkspace(): string {
    return createFileTree(
      {
        "callidescope.config.json": JSON.stringify({
          limits: { maximumCallableDepth: 6 },
          projectConfigurationPath: "callidescope.config.js",
          projectTsconfigPath: "tsconfig.json",
        }),
        "packages/readable/callidescope.config.js": PROJECT_CONFIGURATION,
        "packages/readable/src/index.ts":
          "export function entry(): void {\n  helper();\n}\n\nfunction helper(): void {}\n",
        "packages/readable/tsconfig.json": JSON.stringify({
          compilerOptions: { noLib: true, target: "es2022" },
          include: ["src/**/*.ts"],
        }),
      },
      { label: "callidescope-packed-project" },
    );
  }

  /** A two-commit repository of its own, whose second commit deepens a stack. */
  function writeRepository(): string {
    const directory = writeWorkspace();
    // Git's own variables, set under a hook, would point at this checkout.
    const environment = Object.fromEntries(
      Object.entries(process.env).filter(([name]) => !name.startsWith("GIT_")),
    );
    const commit = (message: string): void => {
      for (const args of [
        ["add", "--all"],
        ["commit", "--quiet", "--message", message],
      ]) {
        execFileSync("git", ["-C", directory, ...args], {
          env: environment,
          stdio: "pipe",
        });
      }
    };

    execFileSync("git", ["-C", directory, "init", "--initial-branch", "main"], {
      env: environment,
      stdio: "pipe",
    });

    for (const [name, value] of [
      ["user.name", "Test"],
      ["user.email", "test@example.com"],
      ["commit.gpgsign", "false"],
    ] as const) {
      execFileSync("git", ["-C", directory, "config", name, value], {
        env: environment,
        stdio: "pipe",
      });
    }

    commit("first");
    fs.writeFileSync(
      path.join(directory, "packages/readable/src/index.ts"),
      "export function entry(): void {\n  helper();\n}\n\nfunction helper(): void {\n  leaf();\n}\n\nfunction leaf(): void {}\n",
    );
    commit("second");
    // A comparison needs installed packages, which both sides link to.
    fs.mkdirSync(path.join(directory, "node_modules"));

    return directory;
  }

  /** Runs the installed binary from `directory`, which is outside the sandbox. */
  async function callidescope(
    directory: string,
    args: readonly string[],
  ): Promise<CommandResult> {
    return packed.run(directory, [
      ...args,
      "--config",
      path.join(directory, "callidescope.config.json"),
    ]);
  }

  it("lists its commands under --help", async () => {
    expect.hasAssertions();

    const result = await packed.command("callidescope", ["--help"]).run();

    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain("measure");
    expect(result.stdout).toContain("compare");
    expect(result.stdout).toContain("depth");
    expect(result.stdout).toContain("limits");
  });

  it("prints the help and fails when no command is named", async () => {
    expect.hasAssertions();

    const result = await packed.command("callidescope", []).run();

    expect(result.exitCode).toBe(1);
    expect(result.stdout).toBe("");
    expect(result.stderr).toContain("compare [options]");
  });

  it("measures, compares and traces a repository outside the workspace", async () => {
    expect.hasAssertions();

    const directory = writeRepository();
    const measured = await callidescope(directory, ["measure"]);

    expect(measured.exitCode).toBe(0);
    expect(measured.stdout).toContain("# 🔬 Callidescope");

    const compared = await callidescope(directory, [
      "compare",
      "--base",
      "HEAD~1",
    ]);

    expect(compared.exitCode).toBe(0);
    expect(compared.stdout).toMatch(
      /^## 🔬 Callidescope\n\n\*\*Call stacks:\*\* 1 deeper/,
    );

    const traced = await callidescope(directory, [
      "depth",
      "--addresses",
      "packages/readable/src/index.ts#entry",
    ]);

    expect(traced.exitCode).toBe(0);
    expect(traced.stdout).toContain("leaf");
  });

  it("bundles the workspace's private packages", () => {
    const installed = path.join(packed.directory, "node_modules/@callidescope");
    // pnpm symlinks each package, and `fs.globSync` does not follow links.
    const files = fs.readdirSync(installed).flatMap((name) => {
      const directory = fs.realpathSync(path.join(installed, name));

      return fs
        .globSync("dist/**/*.js", { cwd: directory })
        .map((file) => path.join(directory, file));
    });
    const imported = files.filter((file) =>
      /(from|import\()\s*"@codebase\//.test(fs.readFileSync(file, "utf8")),
    );

    expect(files).not.toStrictEqual([]);
    expect(
      fs.existsSync(path.join(packed.directory, "node_modules/@codebase")),
    ).toBe(false);
    expect(imported).toStrictEqual([]);
  });

  it("declares every package its published code imports", () => {
    const undeclared = ["cli", "core", "input", "interface", "output"].flatMap(
      (name) =>
        findUndeclaredImports(
          path.join(packed.directory, "node_modules/@callidescope", name),
        ),
    );

    expect(undeclared).toStrictEqual([]);
  });

  it("lists the limits each project resolved", async () => {
    expect.hasAssertions();

    const result = await callidescope(writeWorkspace(), ["limits"]);

    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain("packages/readable");
  });

  it("types a configuration imported from its interface package", async () => {
    expect.hasAssertions();

    fs.writeFileSync(
      path.join(packed.directory, "consumer.ts"),
      `import type { CallidescopeConfiguration } from "@callidescope/interface";\nexport const configuration: Partial<CallidescopeConfiguration> = {};\n`,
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
