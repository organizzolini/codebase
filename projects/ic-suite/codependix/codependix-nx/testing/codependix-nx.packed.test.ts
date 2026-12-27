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
  });

  it("fails the gate of a project that crosses a forbidden boundary", async () => {
    expect.hasAssertions();

    const result = await runTarget("a:codependix-measure");

    expect(result.exitCode).not.toBe(0);
    expect(result.stdout + result.stderr).toContain("a-is-a-leaf");
  });

  it("declares every package its published code imports", () => {
    // pnpm links only the plugin at the root; its packages sit in its store.
    const packages = fs.globSync(
      "node_modules/.pnpm/@codependix+*/node_modules/@codependix/*",
      { cwd: workspace.directory },
    );
    const undeclared = packages.flatMap((directory) =>
      findUndeclaredImports(path.join(workspace.directory, directory)),
    );

    expect(packages).not.toStrictEqual([]);
    expect(undeclared).toStrictEqual([]);
  });
});
