import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

import { beforeAll, describe, expect, it } from "vitest";

import { writeFileTree } from "@codebase/testing";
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

describe("the codependix plugin installed from a registry", () => {
  const registry = usePackedRegistry({
    localScopes: ["@codependix"],
    packages: [
      "@codependix/core",
      "@codependix/input",
      "@codependix/interface",
      "@codependix/nx",
      "@codependix/output",
    ],
    workspaceRoot: WORKSPACE_ROOT,
  });
  let workspace: ConsumerWorkspace;

  /** Writes the project `name`, which depends on each of `dependencies`. */
  function writeProject(name: string, dependencies: readonly string[]): void {
    const project = path.join(workspace.directory, "packages", name);

    fs.mkdirSync(project, { recursive: true });
    fs.writeFileSync(
      path.join(project, "project.json"),
      JSON.stringify({
        implicitDependencies: dependencies,
        name,
        projectType: "library",
      }),
    );
  }

  /** Makes a repository of a folder, with one commit on a branch. */
  function commitAll(directory: string, branch = "main"): void {
    // Git's own variables, set under a hook, would point at this checkout.
    const environment = Object.fromEntries(
      Object.entries(process.env).filter(([name]) => !name.startsWith("GIT_")),
    );

    for (const args of [
      ["init", "--quiet", "--initial-branch", branch],
      ["config", "user.name", "Test"],
      ["config", "user.email", "test@example.com"],
      ["config", "commit.gpgsign", "false"],
      ["add", "--all"],
      ["commit", "--quiet", "--message", "first"],
    ]) {
      execFileSync("git", ["-C", directory, ...args], {
        env: environment,
        stdio: "pipe",
      });
    }
  }

  /** Runs `nx run <target>` with the daemon off and room for a cold start. */
  async function runTarget(target: string): Promise<CommandResult> {
    return workspace
      .command("nx", ["run", target, "--skipNxCache"])
      .withEnvironment({ NX_DAEMON: "false" })
      .withTimeout(240_000)
      .run();
  }

  beforeAll(async () => {
    workspace = await registry.runner.createWorkspace({
      dependencies: {
        nx: installedVersion(WORKSPACE_ROOT, "nx"),
        typescript: installedVersion(WORKSPACE_ROOT, "typescript"),
      },
      packages: ["@codependix/nx"],
    });
    workspace.registerPlugin("@codependix/nx", {
      configurationPath: "packages/tools/codependix.config.json",
      projectConfigurationPath: "configuration/codependix.config.json",
      projectTsconfigPath: "tsconfig.json",
    });
    // The gate runs in this process, from the installed `dist/`, so the
    // workspace's own compiler options no longer need to emit decorator metadata.
    fs.writeFileSync(
      path.join(workspace.directory, "tsconfig.json"),
      JSON.stringify({
        compilerOptions: { module: "esnext", target: "es2022" },
      }),
    );
    writeProject("tools", []);
    fs.writeFileSync(
      path.join(workspace.directory, "packages/tools/codependix.config.json"),
      JSON.stringify({
        boundaries: {
          nxProjects: [
            {
              from: { id: ["a"] },
              kind: "forbid",
              name: "a-is-a-leaf",
              to: { id: ["b"] },
            },
          ],
        },
        projectConfigurationPath: "configuration/codependix.config.json",
        projectTsconfigPath: "tsconfig.json",
      }),
    );
    writeProject("a", ["b"]);
    writeProject("b", []);
  });

  it("passes the gate of a project that breaks no boundary", async () => {
    expect.hasAssertions();

    const result = await runTarget("b:codependix-measure");

    expect(result.exitCode).toBe(0);
    expect(readTaskOutput(result.stdout)).toBe("");
  });

  it("fails the gate of a project that crosses a forbidden boundary", async () => {
    expect.hasAssertions();

    const result = await runTarget("a:codependix-measure");

    expect(result.exitCode).not.toBe(0);
    expect(readTaskOutput(result.stdout)).toBe(
      "nxProjects a: a-is-a-leaf: a must not depend on b.",
    );
  });

  // The layout the README shows, whose configuration the root project holds.
  it("judges a project at the workspace root without those beneath it", async () => {
    const root = await registry.runner.createWorkspace({
      dependencies: {
        nx: installedVersion(WORKSPACE_ROOT, "nx"),
        typescript: installedVersion(WORKSPACE_ROOT, "typescript"),
      },
      packages: ["@codependix/nx"],
    });
    const configurationPath = "codependix.config.ts";
    const configuration = (exclude: readonly string[]): string =>
      `export default ${JSON.stringify({
        boundaries: {
          fileImports: {
            typescript: [{ kind: "acyclic", name: "no-file-cycles" }],
          },
        },
        exclude,
        projectConfigurationPath: "codependix.config.ts",
        projectTsconfigPath: "tsconfig.json",
      })};\n`;
    const cycle = (folder: string): Record<string, string> => ({
      [`${folder}/first.ts`]: 'import "./second";\n',
      [`${folder}/second.ts`]: 'import "./first";\n',
    });
    root.registerPlugin("@codependix/nx", {
      configurationPath,
      projectConfigurationPath: "codependix.config.ts",
      projectTsconfigPath: "tsconfig.json",
    });
    writeFileTree(root.directory, {
      [configurationPath]: configuration([]),
      "packages/a/project.json": JSON.stringify({ name: "a" }),
      "project.json": JSON.stringify({ name: "whole" }),
      "src/index.ts": "export {};\n",
      "tsconfig.json": JSON.stringify({ compilerOptions: { noLib: true } }),
      ...cycle("packages/a"),
    });
    const measureAll = async (): Promise<CommandResult> =>
      root
        .command("nx", ["run-many", "-t", "codependix-measure"])
        .withEnvironment({ NX_DAEMON: "false" })
        .withTimeout(240_000)
        .run();

    const passed = await measureAll();

    expect(passed.stdout).toContain("- whole\n");
    expect(passed.exitCode).toBe(0);

    writeFileTree(root.directory, cycle("src"));
    const failed = await measureAll();

    expect(failed.exitCode).not.toBe(0);
    expect(failed.stdout + failed.stderr).toContain("src/first.ts");

    // One run that logs, to see its log line stay out of the report.
    writeFileTree(root.directory, {
      [configurationPath]: configuration(["a"]),
      "packages/a/tsconfig.json": "{}",
    });
    const excluded = await root
      .command("nx", ["run", "a:codependix-measure"])
      .withEnvironment({ NX_DAEMON: "false" })
      .withTimeout(240_000)
      .run();

    expect(excluded.stderr).toContain("Judged no project that `exclude` names");
    expect(readTaskOutput(excluded.stdout)).toBe(
      "Judged nothing at typescript, where there is no graph for a.",
    );
  });

  // An npm or Yarn workspace, where nothing but a `package.json` declares a project.
  it("judges a project that only a package.json declares, and compares one deleted", async () => {
    expect.hasAssertions();

    const packages = await registry.runner.createWorkspace({
      dependencies: {
        nx: installedVersion(WORKSPACE_ROOT, "nx"),
        typescript: installedVersion(WORKSPACE_ROOT, "typescript"),
      },
      packages: ["@codependix/nx"],
    });
    const { directory } = packages;
    const manifestPath = path.join(directory, "package.json");
    const run = async (...args: string[]): Promise<CommandResult> =>
      packages
        .command("nx", args)
        .withEnvironment({ NX_DAEMON: "false" })
        .withTimeout(240_000)
        .run();

    packages.registerPlugin("@codependix/nx", {
      configurationPath: "packages/tools/codependix.config.json",
      projectConfigurationPath: "codependix.config.json",
      projectTsconfigPath: "tsconfig.json",
    });
    writeFileTree(directory, {
      ".gitignore": "node_modules\n.nx\n",
      "fixtures/package.json": JSON.stringify({ name: "fixture" }),
      "package.json": JSON.stringify({
        ...(JSON.parse(fs.readFileSync(manifestPath, "utf8")) as object),
        workspaces: ["packages/*"],
      }),
      "packages/gone/package.json": JSON.stringify({ name: "gone" }),
      "packages/gone/src/first.ts": 'import "./second";\n',
      "packages/gone/src/second.ts": "export {};\n",
      "packages/gone/tsconfig.json": "{}",
      "packages/looped/package.json": JSON.stringify({ name: "looped" }),
      "packages/looped/src/first.ts": 'import "./second";\n',
      "packages/looped/src/second.ts": 'import "./first";\n',
      // As Nx writes one: it names no file, only the configuration that does.
      "packages/looped/tsconfig.json": JSON.stringify({
        files: [],
        include: [],
        references: [{ path: "./tsconfig.lib.json" }],
      }),
      "packages/looped/tsconfig.lib.json": JSON.stringify({ include: ["src"] }),
      "packages/tools/codependix.config.json": JSON.stringify({
        boundaries: {
          fileImports: {
            typescript: [{ kind: "acyclic", name: "no-file-cycles" }],
          },
        },
        projectConfigurationPath: "codependix.config.json",
        projectTsconfigPath: "tsconfig.json",
      }),
      "packages/tools/package.json": JSON.stringify({ name: "tools" }),
    });

    const measured = await run("run-many", "-t", "codependix-measure");

    expect(measured.exitCode).not.toBe(0);
    expect(measured.stdout).toContain("for 3 projects");
    expect(measured.stdout + measured.stderr).toContain("no-file-cycles");
    expect(measured.stdout).toContain(
      "Judged nothing at typescript, where there is no graph for tools.",
    );

    commitAll(directory);
    fs.rmSync(path.join(directory, "packages/gone"), { recursive: true });

    const compared = await run("run", "tools:codependix-compare");

    expect(compared.stdout).toContain("Deleted project: 1 file import");
    expect(compared.exitCode).toBe(0);
  });

  it("judges by its own registration's configuration, anew when a file that imports changes", async () => {
    expect.hasAssertions();

    const twice = await registry.runner.createWorkspace({
      dependencies: {
        nx: installedVersion(WORKSPACE_ROOT, "nx"),
        typescript: installedVersion(WORKSPACE_ROOT, "typescript"),
      },
      packages: ["@codependix/nx"],
    });
    const { directory } = twice;
    const cached = "Nx read the output from the cache";
    const forbidden = (id: string): string =>
      `export const nxProjects = ${JSON.stringify([
        {
          from: { id: ["a"] },
          kind: "forbid",
          name: "a-is-a-leaf",
          to: { id: [id] },
        },
      ])};\n`;
    const configuration = (rules: string): string =>
      `import { nxProjects } from "./rules/${rules}.mjs";
export default {
  boundaries: { nxProjects },
  projectConfigurationPath: "codependix.config.json",
  projectTsconfigPath: "tsconfig.json",
};
`;
    const run = async (target: string): Promise<CommandResult> =>
      twice
        .command("nx", ["run", target])
        .withEnvironment({ NX_DAEMON: "false" })
        .withTimeout(240_000)
        .run();

    writeFileTree(directory, {
      ".gitignore": "node_modules\n.nx\n",
      "first.config.mjs": configuration("first"),
      // Nx takes comments here, and no executor reads the file.
      "nx.json": `// Two registrations.\n${JSON.stringify({
        defaultBase: "trunk",
        plugins: ["first", "second"].map((name) => ({
          options: {
            compareTargetName: `${name}-compare`,
            configurationPath: `${name}.config.mjs`,
            measureTargetName: `${name}-measure`,
            projectConfigurationPath: "codependix.config.json",
            projectTsconfigPath: "tsconfig.json",
          },
          plugin: "@codependix/nx",
        })),
      })}`,
      "packages/a/project.json": JSON.stringify({
        implicitDependencies: ["b"],
        name: "a",
      }),
      "packages/a/src/second.ts": "export {};\n",
      "packages/a/tsconfig.json": "{}",
      "packages/b/project.json": JSON.stringify({ name: "b" }),
      "packages/c/project.json": JSON.stringify({ name: "c" }),
      "rules/first.mjs": forbidden("c"),
      "rules/second.mjs": forbidden("b"),
      "second.config.mjs": configuration("second"),
    });
    commitAll(directory, "trunk");

    await expect(run("a:first-measure")).resolves.toMatchObject({
      exitCode: 0,
    });
    await expect(run("a:first-measure")).resolves.toMatchObject({
      exitCode: 0,
      stdout: expect.stringContaining(cached) as string,
    });

    const second = await run("a:second-measure");

    expect(second.exitCode).not.toBe(0);
    expect(second.stdout).toContain("a must not depend on b.");

    writeFileTree(directory, { "rules/first.mjs": forbidden("b") });
    const edited = await run("a:first-measure");

    expect(edited.exitCode).not.toBe(0);
    expect(edited.stdout).toContain("a must not depend on b.");

    // The base is the workspace's own, there being no `main`.
    writeFileTree(directory, {
      "packages/a/src/first.ts": 'import "./second";\n',
    });
    const compared = await run("a:first-compare");

    expect(compared).toMatchObject({ exitCode: 0 });
    expect(compared.stdout).toContain("added <code>second.ts</code>");
  }, 1_200_000);

  it("declares every package its published code imports", () => {
    // pnpm links only the plugin at the root; its packages sit in its store.
    const packages = fs.globSync(
      "node_modules/.pnpm/@codependix+*/node_modules/@codependix/*",
      {
        cwd: workspace.directory,
      },
    );
    const undeclared = packages.flatMap((directory) =>
      findUndeclaredImports(path.join(workspace.directory, directory)),
    );

    expect(packages).not.toStrictEqual([]);
    expect(undeclared).toStrictEqual([]);
  });
});
