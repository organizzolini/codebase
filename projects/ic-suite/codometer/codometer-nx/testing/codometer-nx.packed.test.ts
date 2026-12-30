import fs from "node:fs";
import path from "node:path";

import { beforeAll, describe, expect, it } from "vitest";

import {
  findUndeclaredImports,
  installedVersion,
  readTaskOutput,
  usePackedRegistry,
} from "@codebase/testing/end-to-end";

import type {
  CommandResult,
  ConsumerWorkspace,
} from "@codebase/testing/end-to-end";

const WORKSPACE_ROOT = path.resolve(import.meta.dirname, "../../../../..");

describe("the codometer plugin installed from a registry", () => {
  const registry = usePackedRegistry({
    localScopes: ["@codometer"],
    packages: [
      "@codometer/input",
      "@codometer/interface",
      "@codometer/core",
      "@codometer/nx",
      "@codometer/output",
    ],
    workspaceRoot: WORKSPACE_ROOT,
  });
  let workspace: ConsumerWorkspace;

  /** Writes a project of one source file, held to a limit of `lines` lines of code. */
  function writeProject(name: string, lines: number): void {
    const project = path.join(workspace.directory, "packages", name);

    fs.mkdirSync(path.join(project, "src"), { recursive: true });
    fs.writeFileSync(
      path.join(project, "project.json"),
      JSON.stringify({ name, projectType: "library" }),
    );
    fs.writeFileSync(
      path.join(project, "codometer.config.mjs"),
      `export default { defaultInput: "codebase", format: "json", limits: [{ metric: "codebase.linesOfCode", value: ${String(lines)} }] };\n`,
    );
    fs.writeFileSync(
      path.join(project, "src/index.ts"),
      "export const one = 1;\nexport const two = 2;\nexport const three = 3;\n",
    );
  }

  /** Runs `nx run <target>` with the daemon off and room for a cold start. */
  async function runTarget(
    target: string,
    args: readonly string[] = [],
  ): Promise<CommandResult> {
    return workspace
      .command("nx", ["run", target, "--skipNxCache", ...args])
      .withEnvironment({ NX_DAEMON: "false" })
      .withTimeout(240_000)
      .run();
  }

  /** Writes the workspace configuration, then a change to each project on a new branch. */
  async function writeBranch(): Promise<void> {
    const tools = path.join(workspace.directory, "tools");
    const changes = {
      projects: {
        configuration: "codometer.config.mjs",
        marker: "packages/*/project.json",
      },
      types: [
        {
          emoji: "🧱",
          files: "**/*.module.ts",
          label: "module",
          plural: "modules",
        },
      ],
    };

    fs.mkdirSync(tools, { recursive: true });
    fs.writeFileSync(
      path.join(tools, "project.json"),
      JSON.stringify({ name: "tools" }),
    );
    fs.writeFileSync(
      path.join(tools, "codometer.workspace.mjs"),
      `export default ${JSON.stringify({ changes, format: "markdown" })};\n`,
    );
    fs.writeFileSync(
      path.join(workspace.directory, ".gitignore"),
      "node_modules/\n.nx/\n",
    );
    // The workspace's own base, which this checkout has of origin alone.
    const configuration = path.join(workspace.directory, "nx.json");
    fs.writeFileSync(
      configuration,
      JSON.stringify({
        ...(JSON.parse(fs.readFileSync(configuration, "utf8")) as object),
        defaultBase: "release",
      }),
    );
    for (const args of [
      ["init", "--initial-branch=work"],
      ["add", "--all"],
      [
        "-c",
        "user.name=test",
        "-c",
        "user.email=test@example.com",
        "-c",
        "commit.gpgsign=false",
        "commit",
        "--message=release",
      ],
      ["update-ref", "refs/remotes/origin/release", "HEAD"],
    ]) {
      const result = await workspace.command("git", args).run();

      expect(result).toMatchObject({ exitCode: 0 });
    }

    for (const name of ["roomy", "cramped"]) {
      fs.writeFileSync(
        path.join(workspace.directory, "packages", name, "src/fresh.module.ts"),
        "export const fresh = 1;\n",
      );
    }
  }

  beforeAll(async () => {
    workspace = await registry.runner.createWorkspace({
      dependencies: { nx: installedVersion(WORKSPACE_ROOT, "nx") },
      packages: ["@codometer/nx"],
    });
    workspace.registerPlugin("@codometer/nx", {
      configurationPath: "tools/codometer.workspace.mjs",
      projectConfigurationPath: "codometer.config.mjs",
    });
    writeProject("roomy", 100);
    writeProject("cramped", 1);
    await writeBranch();
  });

  it("declares every package its published code imports", () => {
    // pnpm links only the plugin at the root; its packages sit in its store.
    const packages = fs.globSync(
      "node_modules/.pnpm/@codometer+*/node_modules/@codometer/*",
      { cwd: workspace.directory },
    );
    const undeclared = packages.flatMap((directory) =>
      findUndeclaredImports(path.join(workspace.directory, directory)),
    );

    expect(packages).not.toStrictEqual([]);
    expect(undeclared).toStrictEqual([]);
  });

  it("passes the limit of a project within its limits", async () => {
    expect.hasAssertions();

    const result = await runTarget("roomy:codometer-measure");

    expect(result.exitCode).toBe(0);
    // A log line would make this no JSON.
    expect(JSON.parse(readTaskOutput(result.stdout))).toMatchObject({
      failures: [],
    });
  }, 900_000);

  it("fails the limit of a project that breaches one", async () => {
    expect.hasAssertions();

    const result = await runTarget("cramped:codometer-measure");

    expect(result.exitCode).not.toBe(0);
    expect(readTaskOutput(result.stdout)).toMatch(
      /^\{\n[^]*\n\}\s+Breached linesOfCode: measured \d+, limit 1$/u,
    );
    expect(result.stdout).not.toContain('"context"');
  });

  it("reports what a branch changed since nx.json's defaultBase, of one project and of the workspace", async () => {
    expect.hasAssertions();

    // The side script has to resolve from the installed packages.
    const project = await runTarget("roomy:codometer-compare", [
      "--output=roomy.md",
    ]);
    const whole = await runTarget("tools:codometer-compare", [
      "--output=workspace.md",
    ]);
    const read = (file: string): string =>
      fs.readFileSync(path.join(workspace.directory, file), "utf8");

    expect(project).toMatchObject({ exitCode: 0 });
    // The report went to its file, and the log line saying so is no output.
    expect(readTaskOutput(project.stdout)).toBe("");
    expect(project.stderr).toContain("Wrote a report");
    expect(whole).toMatchObject({ exitCode: 0 });
    expect(read("roomy.md")).toContain("`roomy`");
    expect(read("roomy.md")).not.toContain("`cramped`");
    expect(read("roomy.md")).toContain("codebase.linesOfCode");
    expect(read("workspace.md")).toContain("`roomy`");
    expect(read("workspace.md")).toContain("`cramped`");
  }, 900_000);
});
