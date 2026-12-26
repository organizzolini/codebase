import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, symlinkSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { ExecutionService } from "@codebase/processes";
import {
  createTemporaryDirectory,
  loadTypescriptInChildren,
} from "@codebase/testing";

import {
  comparedRepository,
  PROJECT_CONFIGURATION,
  projectFiles,
} from "../../../../../../../testing/compared-repository";
import { sideOutcomeSchema } from "../side-measurement/side-measurement.constants";

import { SIDE_SCRIPT } from "./branch-comparison.constants";

import type { SideOutcome } from "../side-measurement/side-measurement.types";

/** For tests that start a process per side, loading TypeScript. */
const PROCESSES = { timeout: 60_000 };

/** An app whose configuration imports the excluded words from a package. */
function appOf(exclusions: string): Record<string, string> {
  return {
    ...projectFiles("app", {
      code: "const gather = 1;\nconst zebra = 2;\n",
      exclusions: `@fixture/${exclusions}`,
    }),
    "app/package.json": JSON.stringify({
      dependencies: { [`@fixture/${exclusions}`]: "workspace:*" },
      name: "app",
      type: "module",
    }),
  };
}

/** A workspace package listing the excluded words, imported by its name. */
function exclusionsPackage(
  folder: string,
  words: string[],
): Record<string, string> {
  return {
    [`${folder}/index.ts`]: `export const words = ${JSON.stringify(words)};\n`,
    [`${folder}/package.json`]: JSON.stringify({
      exports: { ".": "./index.ts" },
      name: `@fixture/${path.basename(folder)}`,
      type: "module",
    }),
  };
}

/** Links a package into the app as an install would. */
function install(root: string, name: string): void {
  const modules = path.join(root, "app/node_modules/@fixture");

  mkdirSync(modules, { recursive: true });
  symlinkSync(path.join(root, name), path.join(modules, name));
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
  const folder = createTemporaryDirectory("coinagerie-side-test");
  const request = path.join(folder, "request.json");
  const output = path.join(folder, "output.json");

  writeFileSync(
    request,
    JSON.stringify({
      directories: [],
      projectConfigurationPath: PROJECT_CONFIGURATION,
      workspaceRoot: root,
    }),
  );
  const result = await new ExecutionService().executeAsync([
    process.execPath,
    createRequire(import.meta.url).resolve(SIDE_SCRIPT),
    request,
    output,
  ]);
  expect(result).toMatchObject({ status: 0 });

  return sideOutcomeSchema.parse(JSON.parse(readFileSync(output, "utf8")));
}

describe("branchComparisonService (integration)", () => {
  it(
    "resolves workspace links inside each snapshot, for a package on either side only",
    PROCESSES,
    async () => {
      loadTypescript();
      const repository = await comparedRepository(
        { ...appOf("old"), ...exclusionsPackage("old", ["zebra"]) },
        { processes: true },
      );
      install(repository.root, "old");
      repository.remove("old");
      repository.remove("app/node_modules");
      repository.write({
        ...appOf("new"),
        ...exclusionsPackage("new", ["gather"]),
      });
      install(repository.root, "new");

      const comparison = await repository.compare();

      expect(comparison.created.map(({ word }) => word)).toStrictEqual([
        "zebra",
      ]);
      expect(comparison.deleted.map(({ word }) => word)).toStrictEqual([
        "gather",
      ]);
    },
  );

  it("measures a snapshot as it measures the checkout", PROCESSES, async () => {
    loadTypescript();
    const repository = await comparedRepository(
      projectFiles("app", {
        code: "const gather = 1;\n",
        glossary: { gather: "To collect." },
      }),
    );
    const snapshot = createTemporaryDirectory("coinagerie-snapshot-test");
    execFileSync("git", [
      "-C",
      repository.root,
      "checkout-index",
      "--all",
      `--prefix=${snapshot}/`,
    ]);

    const checkout = await measureFolder(repository.root);

    expect(checkout).toHaveProperty("measurement.projects.0.name", "app");
    await expect(measureFolder(snapshot)).resolves.toStrictEqual(checkout);
  });
});
