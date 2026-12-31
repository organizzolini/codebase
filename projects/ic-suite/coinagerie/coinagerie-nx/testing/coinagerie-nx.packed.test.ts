import fs from "node:fs";
import path from "node:path";

import { beforeAll, describe, expect, it } from "vitest";

import { createTemporaryDirectory, writeFileTree } from "@codebase/testing";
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

  /** Installs the plugin, configured at a path, into a workspace of its own. */
  async function createWorkspace(
    configurationPath: string,
  ): Promise<ConsumerWorkspace> {
    const created = await registry.runner.createWorkspace({
      dependencies: { nx: installedVersion(WORKSPACE_ROOT, "nx") },
      packages: ["@coinagerie/nx"],
    });
    created.registerPlugin("@coinagerie/nx", {
      configurationPath,
      projectConfigurationPath: "coinagerie.config.mjs",
    });

    return created;
  }

  /** Runs `nx run <target>` with the daemon off and room for a cold start. */
  async function runTarget(
    target: string,
    args: readonly string[] = [],
    consumer = workspace,
  ): Promise<CommandResult> {
    return consumer
      .command("nx", ["run", target, "--skipNxCache", ...args])
      .withEnvironment({ NX_DAEMON: "false" })
      .withTimeout(240_000)
      .run();
  }

  /** As `runTarget`, answered from the cache where Nx has it. */
  async function runCached(
    target: string,
    consumer = workspace,
  ): Promise<CommandResult> {
    return consumer
      .command("nx", ["run", target])
      .withEnvironment({ NX_DAEMON: "false" })
      .withTimeout(240_000)
      .run();
  }

  /** Makes everything a workspace holds what `origin/release`, its base, holds. */
  async function commitRelease(consumer: ConsumerWorkspace): Promise<void> {
    writeFileTree(consumer.directory, { ".gitignore": "node_modules\n.nx\n" });
    // The workspace's own base, which this checkout has of origin alone.
    const configuration = path.join(consumer.directory, "nx.json");
    fs.writeFileSync(
      configuration,
      JSON.stringify({
        ...(JSON.parse(fs.readFileSync(configuration, "utf8")) as object),
        defaultBase: "release",
      }),
    );

    for (const args of [
      ["init", "--initial-branch", "work"],
      ["add", "--all"],
      ["commit", "--message", "release"],
      ["update-ref", "refs/remotes/origin/release", "HEAD"],
    ]) {
      const result = await git(consumer, ...args);

      expect(result).toMatchObject({ exitCode: 0 });
    }
  }

  /** Runs git in a workspace, as a user of its own. */
  async function git(
    consumer: ConsumerWorkspace,
    ...args: readonly string[]
  ): Promise<CommandResult> {
    return consumer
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
    workspace = await createWorkspace("tools/coinagerie.workspace.mjs");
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

    await commitRelease(workspace);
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

  it("measures packages only a package.json declares, anew when a file their configuration imports changes", async () => {
    expect.hasAssertions();

    const packages = await createWorkspace("packages/shared/words.mjs");
    const { directory } = packages;
    const words = (excluded: readonly string[]): string =>
      `export default { exclude: { words: ${JSON.stringify(excluded)} } };\n`;
    const measure = "@shop/orders:coinagerie-measure";

    fs.appendFileSync(
      path.join(directory, "pnpm-workspace.yaml"),
      '\npackages:\n  - "packages/*"\n',
    );
    writeFileTree(directory, {
      "fixtures/stray/coinagerie.config.mjs": "export default {};\n",
      "fixtures/stray/package.json": JSON.stringify({ name: "stray" }),
      "packages/orders/coinagerie.config.mjs": `import shared from "../shared/words.mjs";
export default { ...shared, outputs: [{ path: "GLOSSARY.md", type: "markdown" }] };
`,
      "packages/orders/package.json": JSON.stringify({ name: "@shop/orders" }),
      "packages/orders/src/orbit-planner.ts":
        "export const orbitPlanner = 1;\n",
      "packages/shared/package.json": JSON.stringify({ name: "@shop/shared" }),
      "packages/shared/words.mjs": words(["planner"]),
    });
    await commitRelease(packages);

    const listed = await packages
      .command("nx", ["show", "projects", "--json"])
      .withEnvironment({ NX_DAEMON: "false" })
      .withTimeout(240_000)
      .run();

    expect(listed.stdout).not.toContain("stray");

    await runTarget(measure, ["--write"], packages);
    await runCached(measure, packages);

    await expect(runCached(measure, packages)).resolves.toMatchObject({
      exitCode: 0,
      stdout: expect.stringContaining(
        "Nx read the output from the cache",
      ) as string,
    });

    writeFileTree(directory, { "packages/shared/words.mjs": words([]) });
    const edited = await runCached(measure, packages);

    expect(edited.exitCode).not.toBe(0);
    expect(edited.stdout).toContain("missing: planner");

    // It compares every project the imported file affects, though it holds none.
    const compared = await runTarget(
      "@shop/shared:coinagerie-compare",
      [],
      packages,
    );

    expect(compared).toMatchObject({ exitCode: 0 });
    expect(compared.stdout).toContain("planner");
  }, 1_200_000);

  it("measures and compares the one project of a workspace, at its root", async () => {
    expect.hasAssertions();

    const single = await createWorkspace("coinagerie.config.mjs");
    const manifest = path.join(single.directory, "package.json");

    writeFileTree(single.directory, {
      "coinagerie.config.mjs":
        'export default { outputs: [{ path: "GLOSSARY.md", type: "markdown" }] };\n',
      "package.json": JSON.stringify({
        ...(JSON.parse(fs.readFileSync(manifest, "utf8")) as object),
        name: "single",
        nx: {},
      }),
      "src/orbit-planner.ts": "export const orbitPlanner = 1;\n",
    });
    await commitRelease(single);
    await runTarget("single:coinagerie-measure", ["--write"], single);

    await expect(
      runTarget("single:coinagerie-measure", [], single),
    ).resolves.toMatchObject({ exitCode: 0 });

    writeFileTree(single.directory, {
      "src/index.ts": "export const gibbous = 1;\n",
    });
    const measured = await runTarget("single:coinagerie-measure", [], single);

    expect(measured.exitCode).not.toBe(0);
    expect(measured.stdout).toContain("missing: gibbous, index");

    const compared = await runTarget("single:coinagerie-compare", [], single);

    expect(compared).toMatchObject({ exitCode: 0 });
    expect(compared.stdout).toContain("**gibbous**, **index**");
  }, 1_200_000);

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
