import fs from "node:fs";
import path from "node:path";

import { beforeAll, describe, expect, it } from "vitest";

import { writeFileTree } from "@codebase/testing";
import {
  createCommand,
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

/** A project's own configuration, in JavaScript because JSON cannot spell `undefined`. */
const projectConfiguration = (maximumDepth: number): string => `export default {
  entryPoints: {
    addresses: [],
    decorators: [],
    includeExports: true,
    includeOrphans: true,
    includeTests: false,
  },
  exclude: [],
  limits: { maximumCallableBreadth: undefined, maximumCallableDepth: ${maximumDepth} },
  write: { markdown: undefined, mermaid: undefined },
};
`;

/** Three functions deep: `first` calls `second`, which calls `third`. */
const CHAIN = [
  "export function first(): void {",
  "  second();",
  "}",
  "",
  "function second(): void {",
  "  third();",
  "}",
  "",
  "function third(): void {}",
  "",
].join("\n");

describe("the callidescope plugin installed from a registry", () => {
  const registry = usePackedRegistry({
    localScopes: ["@callidescope"],
    packages: [
      "@callidescope/cli",
      "@callidescope/input",
      "@callidescope/interface",
      "@callidescope/core",
      "@callidescope/nx",
      "@callidescope/output",
    ],
    workspaceRoot: WORKSPACE_ROOT,
  });
  let workspace: ConsumerWorkspace;

  /** Installs the plugin into a workspace of its own, configured at a path. */
  async function createWorkspace(
    configurationPath: string,
  ): Promise<ConsumerWorkspace> {
    const created = await registry.runner.createWorkspace({
      dependencies: {
        nx: installedVersion(WORKSPACE_ROOT, "nx"),
        typescript: installedVersion(WORKSPACE_ROOT, "typescript"),
      },
      packages: ["@callidescope/cli", "@callidescope/nx"],
    });
    created.registerPlugin("@callidescope/nx", {
      configurationPath,
      projectConfigurationPath: "callidescope.config.js",
      projectTsconfigPath: "tsconfig.json",
    });
    writeFileTree(created.directory, {
      ".gitignore": "node_modules\n.nx\n",
      [configurationPath]: JSON.stringify({
        limits: { maximumCallableDepth: 6 },
        projectConfigurationPath: "callidescope.config.js",
        projectTsconfigPath: "tsconfig.json",
      }),
    });

    return created;
  }

  /** Writes a project holding `CHAIN` and the depth limit it is held to. */
  function writeProject(
    folder: string,
    maximumDepth: number,
    manifest: Record<string, string>,
    root = workspace.directory,
  ): void {
    writeFileTree(path.join(root, folder), {
      ...manifest,
      "callidescope.config.js": projectConfiguration(maximumDepth),
      "src/index.ts": CHAIN,
      "tsconfig.json": JSON.stringify({
        compilerOptions: { noLib: true, target: "es2022" },
        include: ["**/*.ts"],
      }),
    });
  }

  /** Makes everything the workspace holds what `origin/release` holds. */
  async function commitRelease(directory: string): Promise<void> {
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
      const result = await createCommand("git", [
        "-C",
        directory,
        ...args,
      ]).run();

      expect(result).toMatchObject({ exitCode: 0 });
    }
  }

  /** Names the base a comparison is made with, and deepens a chain. */
  function addCall(directory: string, folder: string): void {
    // The workspace's own base, which this checkout has of origin alone.
    const configuration = path.join(directory, "nx.json");
    fs.writeFileSync(
      configuration,
      JSON.stringify({
        ...(JSON.parse(fs.readFileSync(configuration, "utf8")) as object),
        defaultBase: "release",
      }),
    );
    fs.writeFileSync(
      path.join(directory, folder, "src/index.ts"),
      CHAIN.replace(
        "third(): void {}",
        "third(): void {\n  fourth();\n}\n\nfunction fourth(): void {}",
      ),
    );
  }

  /** Runs `nx run <target>` with the daemon off and room for a cold start. */
  async function runTarget(
    target: string,
    consumer = workspace,
  ): Promise<CommandResult> {
    return consumer
      .command("nx", ["run", target, "--skipNxCache", "--outputStyle=static"])
      .withEnvironment({ NX_DAEMON: "false" })
      .withTimeout(240_000)
      .run();
  }

  /** Runs a command of the tool over a workspace configured in `tools/`. */
  async function runCommand(
    args: string[],
    consumer: ConsumerWorkspace,
  ): Promise<CommandResult> {
    return consumer
      .command("callidescope", [
        ...args,
        "--config",
        "tools/callidescope.config.json",
      ])
      .withTimeout(240_000)
      .run();
  }

  /** A workspace whose configuration lies in a project of its own, `tools`. */
  async function createToolsWorkspace(): Promise<ConsumerWorkspace> {
    const created = await createWorkspace("tools/callidescope.config.json");
    const configuration = path.join(created.directory, "nx.json");
    fs.writeFileSync(
      configuration,
      JSON.stringify({
        ...(JSON.parse(fs.readFileSync(configuration, "utf8")) as object),
        defaultBase: "release",
      }),
    );
    writeFileTree(created.directory, {
      "tools/project.json": JSON.stringify({ name: "tools" }),
    });

    return created;
  }

  beforeAll(async () => {
    workspace = await createWorkspace("tools/callidescope.config.json");
    writeFileTree(workspace.directory, {
      "tools/project.json": JSON.stringify({ name: "tools" }),
    });
    fs.appendFileSync(
      path.join(workspace.directory, "pnpm-workspace.yaml"),
      '\npackages:\n  - "members/*"\n',
    );
    for (const [name, maximumDepth] of [
      ["healthy", 6],
      ["broken", 1],
    ] as const) {
      writeProject(`packages/${name}`, maximumDepth, {
        "project.json": JSON.stringify({ name, projectType: "library" }),
      });
    }
    writeProject("members/member", 1, {
      "package.json": JSON.stringify({ name: "@acme/member" }),
    });
    writeProject("fixtures/stray", 1, {
      "package.json": JSON.stringify({ name: "@acme/stray" }),
    });
  });

  it("passes the check of a project within its depth limit", async () => {
    expect.hasAssertions();

    const result = await runTarget("healthy:callidescope-measure");

    expect(result.exitCode).toBe(0);
    expect(readTaskOutput(result.stdout)).toBe("");
    expect(result.stderr).toContain("Tracing a workspace");
  });

  it("fails the check of a project over its depth limit", async () => {
    expect.hasAssertions();

    const result = await runTarget("broken:callidescope-measure");

    expect(result.exitCode).not.toBe(0);
    // The report from its first line to its last, and no log line.
    expect(readTaskOutput(result.stdout)).toMatch(
      /^## Call stacks over the depth limit \(1\)\n[^{]*\n## Callables over the breadth limit \(0\)\n\nNone\.$/u,
    );
    expect(result.stderr).toContain("Tracing a workspace");
  });

  it("checks a package of the workspace with no project.json, and leaves out a stray manifest", async () => {
    expect.hasAssertions();

    const listed = await workspace
      .command("nx", ["show", "projects", "--json"])
      .withEnvironment({ NX_DAEMON: "false" })
      .withTimeout(240_000)
      .run();

    expect(listed.stdout).toContain("@acme/member");
    expect(listed.stdout).not.toContain("stray");

    const checked = await runTarget("@acme/member:callidescope-measure");

    expect(checked.exitCode).not.toBe(0);
    expect(checked.stdout + checked.stderr).toContain(
      "Call stacks over the depth limit (1)",
    );
  });

  it("checks and compares a single project at the root, until it only holds others", async () => {
    expect.hasAssertions();

    const single = await createWorkspace("callidescope.workspace.json");
    const manifest = path.join(single.directory, "package.json");
    const root = JSON.stringify({
      ...(JSON.parse(fs.readFileSync(manifest, "utf8")) as object),
      name: "single",
      nx: {},
    });
    const measure = async (): Promise<CommandResult> =>
      runTarget("single:callidescope-measure", single);

    writeProject(".", 6, { "package.json": root }, single.directory);
    await commitRelease(single.directory);

    await expect(measure()).resolves.toMatchObject({ exitCode: 0 });

    addCall(single.directory, ".");
    const compared = await runTarget("single:callidescope-compare", single);

    expect(compared.exitCode).toBe(0);
    expect(compared.stdout).toContain("**Call stacks:** 1 deeper");

    // A static run has Nx print all a task wrote, logs too, to standard output.
    const plain = await single
      .command("nx", ["run", "single:callidescope-compare"])
      .withEnvironment({ NX_DAEMON: "false" })
      .withTimeout(240_000)
      .run();

    expect(readTaskOutput(plain.stdout)).toMatch(/^## 🔬 Callidescope\n/u);
    expect(plain.stdout).not.toContain('"context"');
    expect(plain.stderr).toContain("Built call graph edges");

    writeFileTree(single.directory, {
      "callidescope.config.js": projectConfiguration(1),
    });
    const breached = await measure();

    expect(breached.exitCode).not.toBe(0);
    expect(breached.stdout + breached.stderr).toContain(
      "Call stacks over the depth limit (1)",
    );

    // The command refuses a traced project with no configuration, so this does.
    fs.rmSync(path.join(single.directory, "callidescope.config.js"));
    const refused = await measure();

    expect(refused.exitCode).not.toBe(0);
    expect(refused.stdout + refused.stderr).toContain(
      ". is traced but has no callidescope configuration",
    );

    writeProject(
      "packages/nested",
      6,
      { "project.json": JSON.stringify({ name: "nested" }) },
      single.directory,
    );
    const skipped = await measure();

    expect(skipped.exitCode).toBe(0);
    expect(skipped.stdout).toContain("Nothing to check");
  }, 1_200_000);

  it("compares as the command does, once a single root becomes several projects", async () => {
    expect.hasAssertions();

    const single = await createToolsWorkspace();
    const { directory } = single;
    const manifest = path.join(directory, "package.json");
    const root = JSON.stringify({
      ...(JSON.parse(fs.readFileSync(manifest, "utf8")) as object),
      name: "single",
      nx: {},
    });
    writeProject(".", 6, { "package.json": root }, directory);
    await commitRelease(directory);

    // The root keeps its tsconfig, and its code is gone or in a package.
    fs.rmSync(path.join(directory, "src"), { recursive: true });
    fs.rmSync(path.join(directory, "callidescope.config.js"));
    writeProject(
      "packages/moved",
      6,
      { "project.json": JSON.stringify({ name: "moved" }) },
      directory,
    );

    for (const [source, expected] of [
      [CHAIN, "No call stacks changed."],
      ["export function other(): void {}\n", "deleted | <code>first</code>"],
    ] as const) {
      writeFileTree(directory, { "packages/moved/src/index.ts": source });
      const command = await runCommand(
        ["compare", "--base", "origin/release"],
        single,
      );
      const target = await runTarget("tools:callidescope-compare", single);
      const report = command.stdout.trim();

      expect([command.exitCode, target.exitCode]).toStrictEqual([0, 0]);
      expect(report).toContain(expected);
      expect(target.stdout).toContain(report);
    }
  }, 1_200_000);

  it("measures nothing for a documentation-only branch, above a root it does not trace", async () => {
    expect.hasAssertions();

    const several = await createToolsWorkspace();
    const { directory } = several;
    writeProject(
      "packages/one",
      6,
      { "project.json": JSON.stringify({ name: "one" }) },
      directory,
    );
    writeFileTree(directory, {
      "tsconfig.json": JSON.stringify({ include: ["*.ts"] }),
    });
    await commitRelease(directory);
    writeFileTree(directory, { "README.md": "Documentation.\n" });

    // Git's own record: a measurement first adds the working tree to an index of its own.
    const traced = async (name: string, args: string[]): Promise<string> => {
      const trace = path.join(directory, "node_modules", `${name}.trace`);
      const { exitCode, stdout } = await several
        .command(name, args)
        .withEnvironment({ GIT_TRACE: trace, NX_DAEMON: "false" })
        .withTimeout(240_000)
        .run();

      expect(exitCode).toBe(0);

      return stdout + fs.readFileSync(trace, "utf8");
    };

    await expect(
      traced("callidescope", [
        "compare",
        "--base",
        "origin/release",
        "--config",
        "tools/callidescope.config.json",
      ]),
    ).resolves.toContain("--intent-to-add");

    const target = await traced("nx", ["run", "tools:callidescope-compare"]);

    expect(target).toContain("No affected projects to compare.");
    expect(target).toContain("--name-status");
    expect(target).not.toContain("--intent-to-add");
  }, 900_000);

  it("fails where the command fails, when no project of Nx's is covered", async () => {
    expect.hasAssertions();

    const bare = await createToolsWorkspace();
    const run = async (): Promise<CommandResult[]> => [
      await runCommand(["measure"], bare),
      await runTarget("tools:callidescope-measure", bare),
    ];

    for (const { exitCode, stderr, stdout } of await run()) {
      expect(exitCode).not.toBe(0);
      expect(stdout + stderr).not.toContain("Nothing to check");
    }

    // A program that is no project of Nx's, over its limit.
    writeProject("test", 1, {}, bare.directory);

    for (const { exitCode, stderr, stdout } of await run()) {
      expect(exitCode).not.toBe(0);
      expect(stdout + stderr).toContain("depth limit");
    }

    writeProject("test", 6, {}, bare.directory);

    for (const { exitCode } of await run()) expect(exitCode).toBe(0);
  }, 1_200_000);

  it("reports every affected project since nx.json's defaultBase", async () => {
    expect.hasAssertions();

    await commitRelease(workspace.directory);
    addCall(workspace.directory, "packages/healthy");
    const result = await runTarget("tools:callidescope-compare");

    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain("**Call stacks:** 1 deeper");
  }, 900_000);

  it("measures anew when a limit it imports changes, or an ignore file does", async () => {
    expect.hasAssertions();

    const imported = await createWorkspace("callidescope.workspace.mjs");
    const { directory } = imported;
    const limit = (depth: number): string => `export const depth = ${depth};\n`;
    const measure = async (): Promise<CommandResult> =>
      imported
        .command("nx", ["run", "one:callidescope-measure"])
        .withEnvironment({ NX_DAEMON: "false" })
        .withTimeout(240_000)
        .run();

    writeProject(
      "packages/one",
      6,
      { "project.json": JSON.stringify({ name: "one" }) },
      directory,
    );
    writeFileTree(directory, {
      "callidescope.workspace.mjs": `import { depth } from "./shared/limits.mjs";
export default {
  excludeFrom: ["shared/ignored"],
  limits: { maximumCallableDepth: depth },
  projectConfigurationPath: "callidescope.config.js",
  projectTsconfigPath: "tsconfig.json",
};
`,
      "packages/one/callidescope.config.js": `import { depth } from "../../shared/limits.mjs";
${projectConfiguration(6).replace("maximumCallableDepth: 6", "maximumCallableDepth: depth")}`,
      "packages/one/src/deep.ts": CHAIN.replace(
        "third(): void {}",
        "third(): void {\n  fourth();\n}\n\nfunction fourth(): void {}",
      ),
      "shared/ignored": "deep.ts\n",
      "shared/limits.mjs": limit(3),
    });
    await commitRelease(directory);

    await expect(measure()).resolves.toMatchObject({ exitCode: 0 });
    await expect(measure()).resolves.toMatchObject({
      exitCode: 0,
      stdout: expect.stringContaining(
        "Nx read the output from the cache",
      ) as string,
    });

    writeFileTree(directory, { "shared/limits.mjs": limit(1) });
    const lowered = await measure();

    expect(lowered.exitCode).not.toBe(0);

    writeFileTree(directory, { "shared/limits.mjs": limit(3) });

    await expect(measure()).resolves.toMatchObject({ exitCode: 0 });

    writeFileTree(directory, { "shared/ignored": "" });
    const unignored = await measure();

    expect(unignored.exitCode).not.toBe(0);
    expect(unignored.stdout + unignored.stderr).toContain("deep.ts");
  }, 1_200_000);

  it("declares every package its published code imports", () => {
    // pnpm links only the plugin at the root; its packages sit in its store.
    const packages = fs.globSync(
      "node_modules/.pnpm/@callidescope+*/node_modules/@callidescope/*",
      { cwd: workspace.directory },
    );
    const undeclared = packages.flatMap((directory) =>
      findUndeclaredImports(path.join(workspace.directory, directory)),
    );

    expect(packages).not.toStrictEqual([]);
    expect(undeclared).toStrictEqual([]);
  });
});
