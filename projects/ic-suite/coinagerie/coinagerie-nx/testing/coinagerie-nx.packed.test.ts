import fs from "node:fs";
import path from "node:path";

import { beforeAll, describe, expect, it } from "vitest";

import { createTemporaryDirectory } from "@codebase/testing";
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

describe("the coinagerie plugin installed from a registry", () => {
  const registry = usePackedRegistry({
    localScopes: ["@coinagerie"],
    packages: [
      "@coinagerie/core",
      "@coinagerie/input",
      "@coinagerie/interface",
      "@coinagerie/nx",
      "@coinagerie/output",
    ],
    workspaceRoot: WORKSPACE_ROOT,
  });
  let workspace: ConsumerWorkspace;

  /** Writes a project whose source names `orbit` and `planner`, with a glossary destination. */
  function writeProject(name: string): void {
    const project = path.join(workspace.directory, "packages", name);

    fs.mkdirSync(path.join(project, "src"), { recursive: true });
    fs.writeFileSync(
      path.join(project, "project.json"),
      JSON.stringify({ name, projectType: "library" }),
    );
    fs.writeFileSync(
      path.join(project, "coinagerie.config.mjs"),
      'export default { outputs: [{ path: "GLOSSARY.md", type: "markdown" }] };\n',
    );
    fs.writeFileSync(
      path.join(project, "src/orbit-planner.ts"),
      "export const orbitPlanner = 1;\n",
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

  /** As `runTarget`, answered from the cache where Nx has it. */
  async function runCached(target: string): Promise<CommandResult> {
    return workspace
      .command("nx", ["run", target])
      .withEnvironment({ NX_DAEMON: "false" })
      .withTimeout(240_000)
      .run();
  }

  /** Runs git in the workspace, as a user of its own. */
  async function git(...args: readonly string[]): Promise<CommandResult> {
    return workspace
      .command("git", [
        "-c",
        "user.name=Test",
        "-c",
        "user.email=test@example.com",
        "-c",
        "commit.gpgsign=false",
        ...args,
      ])
      .run();
  }

  beforeAll(async () => {
    workspace = await registry.runner.createWorkspace({
      dependencies: { nx: installedVersion(WORKSPACE_ROOT, "nx") },
      packages: ["@coinagerie/nx"],
    });
    workspace.registerPlugin("@coinagerie/nx", {
      configurationPath: "tools/coinagerie.workspace.mjs",
      projectConfigurationPath: "coinagerie.config.mjs",
    });
    writeProject("documented");
    writeProject("undocumented");
    fs.mkdirSync(path.join(workspace.directory, "tools"));
    fs.writeFileSync(
      path.join(workspace.directory, "tools/project.json"),
      JSON.stringify({ name: "tools" }),
    );
    fs.writeFileSync(
      path.join(workspace.directory, "tools/coinagerie.workspace.mjs"),
      "export default {};\n",
    );
  });

  it("passes the check of a project whose glossary covers its words", async () => {
    expect.hasAssertions();

    const written = await runTarget("documented:coinagerie-measure", [
      "--write",
    ]);

    expect(written.exitCode).toBe(0);

    const result = await runTarget("documented:coinagerie-measure");

    expect(result.exitCode).toBe(0);
    expect(readTaskOutput(result.stdout)).toBe("");
  }, 900_000);

  it("fails the check of a project whose glossary lacks its words", async () => {
    expect.hasAssertions();

    const result = await runTarget("undocumented:coinagerie-measure");

    expect(result.exitCode).not.toBe(0);
    expect(readTaskOutput(result.stdout)).toMatch(
      /^🪙 Found a glossary out of step with the code: \S+\n {2}missing: [\w, ]*orbit[\w, ]*\n {2}stale:$/u,
    );
  });

  it("checks a glossary outside the workspace anew each time", async () => {
    expect.hasAssertions();

    const outside = path.join(createTemporaryDirectory("glossary"), "words.md");
    const configuration = path.join(
      workspace.directory,
      "packages/documented/coinagerie.config.mjs",
    );
    const before = fs.readFileSync(configuration, "utf8");
    fs.writeFileSync(
      configuration,
      `export default { outputs: [{ path: ${JSON.stringify(outside)}, type: "markdown" }] };\n`,
    );

    await runCached("documented:coinagerie-measure:write");

    await expect(
      runCached("documented:coinagerie-measure"),
    ).resolves.toMatchObject({ exitCode: 0 });

    fs.writeFileSync(outside, "");
    const emptied = await runCached("documented:coinagerie-measure");

    expect(emptied.exitCode).not.toBe(0);

    fs.writeFileSync(configuration, before);
  }, 900_000);

  it("reports how a branch changed a project's words since nx.json's defaultBase", async () => {
    expect.hasAssertions();

    fs.writeFileSync(
      path.join(workspace.directory, ".gitignore"),
      "node_modules\n.nx\n",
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
    await git("init", "--initial-branch", "work");
    await git("add", "--all");
    await git("commit", "--message", "release");
    await git("update-ref", "refs/remotes/origin/release", "HEAD");
    fs.writeFileSync(
      path.join(workspace.directory, "packages/documented/src/moon.ts"),
      "export const gibbous = 1;\n",
    );

    const result = await runTarget("documented:coinagerie-compare");

    expect(result.exitCode).toBe(0);
    expect(readTaskOutput(result.stdout)).toMatch(
      /^## 🪙 Coinagerie\n[^]*\*\*gibbous\*\*, \*\*moon\*\*$/u,
    );
    expect(result.stdout).not.toContain('"context"');
  });

  it("compares a workspace that lost a project, from one with no configuration of its own", async () => {
    expect.hasAssertions();

    fs.rmSync(path.join(workspace.directory, "packages/undocumented"), {
      recursive: true,
    });

    const result = await runTarget("tools:coinagerie-compare");

    expect(result).toMatchObject({ exitCode: 0 });
    expect(result.stdout).toContain("undocumented");
  }, 900_000);

  it("declares every package its published code imports", () => {
    // pnpm links only the plugin at the root; its packages sit in its store.
    const packages = fs.globSync(
      "node_modules/.pnpm/@coinagerie+*/node_modules/@coinagerie/*",
      { cwd: workspace.directory },
    );
    const undeclared = packages.flatMap((directory) =>
      findUndeclaredImports(path.join(workspace.directory, directory)),
    );

    expect(packages).not.toStrictEqual([]);
    expect(undeclared).toStrictEqual([]);
  });
});
