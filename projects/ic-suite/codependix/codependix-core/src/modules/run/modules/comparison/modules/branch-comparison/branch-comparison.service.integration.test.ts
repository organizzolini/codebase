import { execFileSync } from "node:child_process";
import {
  mkdirSync,
  readFileSync,
  realpathSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

import { ExecutionService } from "@codebase/processes";
import {
  createTemporaryDirectory,
  loadTypescriptInChildren,
} from "@codebase/testing";

import { comparedRepository } from "../../../../../../../testing/branch-repository";
import {
  FIXTURE_CONFIGURATION,
  linkPackages,
  moduleSource,
  workspaceFiles,
} from "../../../../../../../testing/measured-workspace";
import { sideOutcomeSchema } from "../side-measurement/side-measurement.constants";

import {
  isolateNxEnvironment,
  SIDE_SCRIPT,
} from "./branch-comparison.constants";

import type { FixtureProject } from "../../../../../../../testing/measured-workspace";
import type { SideOutcome } from "../side-measurement/side-measurement.types";

/** An app importing one workspace package's module. */
function appProject(library: string, module: string): FixtureProject {
  return {
    dependencies: [library],
    files: {
      "package.json": JSON.stringify({
        dependencies: { [`@fixture/${library}`]: "workspace:*" },
        name: "@fixture/app",
        type: "module",
      }),
      "src/app.module.ts": moduleSource("AppModule", {
        [module]: `@fixture/${library}`,
      }),
    },
    tags: ["framework:nestjs"],
  };
}

/** A workspace package, imported by its name. */
function libraryProject(name: string, module: string): FixtureProject {
  return {
    files: {
      "package.json": JSON.stringify({
        exports: { ".": "./src/index.module.ts" },
        name: `@fixture/${name}`,
        type: "module",
      }),
      "src/index.module.ts": moduleSource(module),
    },
    tags: ["framework:nestjs"],
  };
}

/** An Nx plugin that asks git about the workspace, as callidescope's does. */
const GIT_PLUGIN = [
  'const { execFileSync } = require("node:child_process");',
  "exports.createNodesV2 = [",
  '  "**/project.json",',
  "  (_files, _options, { workspaceRoot }) => {",
  '    execFileSync("git", ["ls-files"], { cwd: workspaceRoot, stdio: "inherit" });',
  "    return [];",
  "  },",
  "];",
  "",
].join("\n");

const PROJECTS = {
  app: appProject("lib", "LibraryModule"),
  lib: libraryProject("lib", "LibraryModule"),
};

/** For tests that start a process per side, loading TypeScript and Nx. */
const PROCESSES = { timeout: 60_000 };

/** Links a package into the app as an install would. */
function install(root: string, name: string): void {
  const modules = path.join(root, "packages/app/node_modules/@fixture");

  mkdirSync(modules, { recursive: true });
  symlinkSync(path.join(root, "packages", name), path.join(modules, name));
}

/** Gives each side's process a TypeScript loader, for this test. */
function loadTypescript(): void {
  loadTypescriptInChildren(
    path.resolve(
      "../../../../configuration/typescript/tsconfig.workspace.json",
    ),
  );
}

/** Runs the side script on a folder, as a comparison does for each side. */
async function measureFolder(root: string): Promise<SideOutcome> {
  const folder = createTemporaryDirectory("codependix-side-test");
  const request = path.join(folder, "request.json");
  const output = path.join(folder, "output.json");

  writeFileSync(
    request,
    JSON.stringify({
      configurationPath: path.join(root, FIXTURE_CONFIGURATION),
      directories: [],
      workspaceRoot: root,
    }),
  );
  const result = await new ExecutionService().executeAsync(
    [
      process.execPath,
      createRequire(import.meta.url).resolve(SIDE_SCRIPT),
      request,
      output,
    ],
    {
      env: isolateNxEnvironment(process.env, realpathSync(root)),
      replaceEnvironment: true,
    },
  );
  expect(result).toMatchObject({ status: 0 });

  return sideOutcomeSchema.parse(JSON.parse(readFileSync(output, "utf8")));
}

describe("branchComparisonService (integration)", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  it(
    "gives a plugin that runs git a repository to ask",
    PROCESSES,
    async () => {
      loadTypescript();
      const repository = await comparedRepository(PROJECTS, {
        files: {
          "nx.json": JSON.stringify({ plugins: ["./tools/git-plugin.js"] }),
          "tools/git-plugin.js": GIT_PLUGIN,
        },
        processes: true,
      });
      install(repository.root, "lib");
      const errors = vi.spyOn(process.stderr, "write");

      await repository.compare();

      expect(errors.mock.calls.join("")).not.toContain("fatal");
    },
  );

  it(
    "builds each side's own graph, whatever Nx variables surround it",
    PROCESSES,
    async () => {
      loadTypescript();
      const repository = await comparedRepository(PROJECTS, {
        processes: true,
      });
      install(repository.root, "lib");
      repository.write({
        "packages/app/project.json": JSON.stringify({
          implicitDependencies: [],
          name: "app",
          tags: ["framework:nestjs"],
        }),
        "packages/app/src/app.module.ts": moduleSource("AppModule"),
      });
      // What a surrounding Nx task sets, all of them naming the checkout.
      vi.stubEnv("NX_WORKSPACE_ROOT_PATH", repository.root);
      vi.stubEnv(
        "NX_WORKSPACE_DATA_DIRECTORY",
        path.join(repository.root, "x"),
      );
      vi.stubEnv("NX_CACHE_DIRECTORY", path.join(repository.root, "y"));
      vi.stubEnv("NX_DAEMON", "true");
      vi.stubEnv("NX_TASK_TARGET_PROJECT", "app");

      const { graphs } = await repository.compare();

      expect(graphs.nxProjects.deleted).toStrictEqual([
        {
          implicit: true,
          source: { name: "app", project: "app" },
          target: { name: "lib", project: "lib" },
        },
      ]);
      expect(graphs.nxProjects.created).toStrictEqual([]);
    },
  );

  it(
    "resolves workspace links inside each snapshot, for a project on either side only",
    PROCESSES,
    async () => {
      loadTypescript();
      const repository = await comparedRepository(PROJECTS, {
        processes: true,
      });
      repository.remove("packages/lib");
      repository.write(
        workspaceFiles({
          app: appProject("tool", "ToolModule"),
          tool: libraryProject("tool", "ToolModule"),
        }),
      );
      install(repository.root, "tool");

      const comparison = await repository.compare();

      expect(comparison.projects).toStrictEqual({
        created: ["tool"],
        deleted: ["lib"],
      });
      expect(
        comparison.graphs.nestjsModules.created.map(({ target }) => target),
      ).toStrictEqual([
        {
          file: "packages/tool/src/index.module.ts",
          name: "ToolModule",
          project: "tool",
        },
      ]);
      expect(
        comparison.graphs.nestjsModules.deleted.map(
          ({ target }) => target.file,
        ),
      ).toStrictEqual(["packages/lib/src/index.module.ts"]);
    },
  );

  it("measures a snapshot as it measures the checkout", PROCESSES, async () => {
    loadTypescript();
    const repository = await comparedRepository(PROJECTS);
    install(repository.root, "lib");
    const snapshot = createTemporaryDirectory("codependix-snapshot-test");
    execFileSync("git", [
      "-C",
      repository.root,
      "checkout-index",
      "--all",
      `--prefix=${snapshot}/`,
    ]);
    linkPackages(snapshot);
    install(snapshot, "lib");

    const checkout = await measureFolder(repository.root);

    expect(checkout).toHaveProperty("measurement.graphs.nxProjects.edges.0");
    await expect(measureFolder(snapshot)).resolves.toStrictEqual(checkout);
  });
});
