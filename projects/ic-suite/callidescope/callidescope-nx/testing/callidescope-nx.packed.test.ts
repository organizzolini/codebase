import fs from "node:fs";
import path from "node:path";

import { beforeAll, describe, expect, it } from "vitest";

import {
  findUndeclaredImports,
  installedVersion,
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
      "@callidescope/input",
      "@callidescope/interface",
      "@callidescope/core",
      "@callidescope/nx",
      "@callidescope/output",
    ],
    workspaceRoot: WORKSPACE_ROOT,
  });
  let workspace: ConsumerWorkspace;

  /** Writes a project holding `CHAIN` and the depth limit it is held to. */
  function writeProject(name: string, maximumDepth: number): void {
    const project = path.join(workspace.directory, "packages", name);

    fs.mkdirSync(path.join(project, "src"), { recursive: true });
    fs.writeFileSync(
      path.join(project, "project.json"),
      JSON.stringify({ name, projectType: "library" }),
    );
    fs.writeFileSync(
      path.join(project, "tsconfig.json"),
      JSON.stringify({
        compilerOptions: { noLib: true, target: "es2022" },
        include: ["src/**/*.ts"],
      }),
    );
    fs.writeFileSync(path.join(project, "src/index.ts"), CHAIN);
    fs.writeFileSync(
      path.join(project, "callidescope.config.js"),
      projectConfiguration(maximumDepth),
    );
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
      packages: ["@callidescope/nx"],
    });
    workspace.registerPlugin("@callidescope/nx", {
      configurationPath: "tools/callidescope.config.json",
      projectConfigurationPath: "callidescope.config.js",
      projectTsconfigPath: "tsconfig.json",
    });
    fs.mkdirSync(path.join(workspace.directory, "tools"));
    fs.writeFileSync(
      path.join(workspace.directory, "tools/project.json"),
      JSON.stringify({ name: "tools" }),
    );
    fs.writeFileSync(
      path.join(workspace.directory, "tools/callidescope.config.json"),
      JSON.stringify({
        limits: { maximumCallableDepth: 6 },
        projectConfigurationPath: "callidescope.config.js",
        projectTsconfigPath: "tsconfig.json",
      }),
    );
    writeProject("healthy", 6);
    writeProject("broken", 1);
  });

  it("passes the check of a project within its depth limit", async () => {
    expect.hasAssertions();

    const result = await runTarget("healthy:callidescope-measure");

    expect(result.exitCode).toBe(0);
  });

  it("fails the check of a project over its depth limit", async () => {
    expect.hasAssertions();

    const result = await runTarget("broken:callidescope-measure");

    expect(result.exitCode).not.toBe(0);
    expect(result.stdout + result.stderr).toContain(
      "Call stacks over the depth limit (1)",
    );
  });

  it("reports every affected project since nx.json's defaultBase", async () => {
    expect.hasAssertions();

    // The workspace's own base, which this checkout has of origin alone.
    const configuration = path.join(workspace.directory, "nx.json");
    fs.writeFileSync(
      configuration,
      JSON.stringify({
        ...(JSON.parse(fs.readFileSync(configuration, "utf8")) as object),
        defaultBase: "release",
      }),
    );
    fs.writeFileSync(
      path.join(workspace.directory, ".gitignore"),
      "node_modules\n.nx\n",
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

    fs.writeFileSync(
      path.join(workspace.directory, "packages/healthy/src/index.ts"),
      CHAIN.replace(
        "third(): void {}",
        "third(): void {\n  fourth();\n}\n\nfunction fourth(): void {}",
      ),
    );
    const result = await runTarget("tools:callidescope-compare");

    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain("**Call stacks:** 1 deeper");
  }, 900_000);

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
