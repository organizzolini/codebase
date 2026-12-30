import { execFileSync } from "node:child_process";
import { mkdirSync, renameSync, rmSync } from "node:fs";
import path from "node:path";

import { vi } from "vitest";

import { ExecutionService, GIT_LOCATION_VARIABLES } from "@codebase/processes";
import { createTemporaryDirectory, writeFileTree } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ComparisonService } from "../src/modules/run/modules/comparison/comparison.service";
import { BranchComparisonModule } from "../src/modules/run/modules/comparison/modules/branch-comparison/branch-comparison.module";
import { BranchComparisonService } from "../src/modules/run/modules/comparison/modules/branch-comparison/branch-comparison.service";
import { SideMeasurementModule } from "../src/modules/run/modules/comparison/modules/side-measurement/side-measurement.module";
import { SideMeasurementService } from "../src/modules/run/modules/comparison/modules/side-measurement/side-measurement.service";

import type { CompareReferencesArguments } from "../src/modules/run/modules/comparison/modules/branch-comparison/branch-comparison.types";
import type { CoinagerieComparison } from "@coinagerie/interface";

/** Where each fixture project holds its configuration. */
export const PROJECT_CONFIGURATION = "configuration/coinagerie.config.ts";

/** A repository on a branch off `main`, with a real comparison. */
export interface ComparedRepository {
  compare: (
    overrides?: Partial<CompareReferencesArguments>,
  ) => Promise<CoinagerieComparison>;
  git: (...args: string[]) => void;
  move: (from: string, to: string) => void;
  remove: (filePath: string) => void;
  root: string;
  write: (files: Record<string, string>) => void;
}

/**
 * A repository on a branch off a `main` holding the files. Each side is
 * measured in this process, unless `processes` asks for its own.
 */
export async function comparedRepository(
  files: Record<string, string>,
  { processes = false }: { processes?: boolean } = {},
): Promise<ComparedRepository> {
  const root = createTemporaryDirectory("coinagerie-compare-test");
  const environment = new ExecutionService().readEnvironmentWithout(
    GIT_LOCATION_VARIABLES,
  );
  const git = (...args: string[]): void => {
    execFileSync("git", ["-C", root, ...args], {
      env: environment,
      stdio: "pipe",
    });
  };
  const write = (written: Record<string, string>): void => {
    writeFileTree(root, written);
  };

  git("init", "--initial-branch", "main");
  git("config", "user.name", "Test");
  git("config", "user.email", "test@example.com");
  git("config", "commit.gpgsign", "false");
  write({ ".gitignore": "node_modules\n", ...files });
  git("add", "--all");
  git("commit", "--message", "main");
  git("switch", "--create", "branch");
  // Linking a side needs the checkout installed.
  mkdirSync(path.join(root, "node_modules"));

  // The class under test needs a module to sit in; this one needs nothing.
  const { module } = await buildTestingModule(ComparisonService, {
    imports: [BranchComparisonModule, SideMeasurementModule],
  });
  const service: BranchComparisonService = module.get(BranchComparisonService, {
    strict: false,
  });

  if (!processes) {
    measureInThisProcess(
      module.get(ExecutionService, { strict: false }),
      module.get(SideMeasurementService, { strict: false }),
    );
  }

  return {
    compare: async (overrides = {}) =>
      service.compareReferences({
        base: "main",
        projectConfigurationPath: PROJECT_CONFIGURATION,
        workingDirectory: root,
        ...overrides,
      }),
    git,
    move: (from, to) => {
      renameSync(path.join(root, from), path.join(root, to));
    },
    remove: (filePath) => {
      rmSync(path.join(root, filePath), { recursive: true });
    },
    root,
    write,
  };
}

/** A project's files: its name, code, configuration and committed glossary. */
export function projectFiles(
  root: string,
  {
    code,
    exclusions,
    glossary,
    name = path.basename(root),
  }: {
    code: string;
    /** A module whose `words` export the configuration leaves out. */
    exclusions?: string;
    glossary?: Record<string, string>;
    name?: string;
  },
): Record<string, string> {
  const excluded = exclusions === undefined ? "" : ", words";
  const configuration = [
    ...(exclusions === undefined
      ? []
      : [`import { words } from "${exclusions}";`]),
    "export default {",
    '  outputs: [{ path: "words.json", type: "json" as const }],',
    `  exclude: { paths: ["configuration/**", "*.json"]${excluded} },`,
    "};",
  ].join("\n");

  return {
    [`${root}/${PROJECT_CONFIGURATION}`]: configuration,
    [`${root}/project.json`]: JSON.stringify({ name }),
    [`${root}/source.ts`]: code,
    ...(glossary === undefined
      ? {}
      : { [`${root}/words.json`]: JSON.stringify(glossary) }),
  };
}

/** Runs each side here, on its request and output files. */
function measureInThisProcess(
  execution: ExecutionService,
  side: SideMeasurementService,
): void {
  vi.spyOn(execution, "executeAsync").mockImplementation(async (command) => {
    // A side's command ends in its request and output files.
    await side.measure(command.slice(-2));

    return { status: 0, stderr: "", stdout: "", timedOut: false };
  });
}
