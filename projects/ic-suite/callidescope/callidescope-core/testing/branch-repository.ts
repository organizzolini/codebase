import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync } from "node:fs";
import path from "node:path";

import { vi } from "vitest";

import { ExecutionService, GIT_LOCATION_VARIABLES } from "@codebase/processes";
import { createTemporaryDirectory, writeFileTree } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ComparisonService } from "../src/modules/callidescope/modules/comparison/comparison.service";
import { BranchComparisonModule } from "../src/modules/callidescope/modules/comparison/modules/branch-comparison/branch-comparison.module";
import { BranchComparisonService } from "../src/modules/callidescope/modules/comparison/modules/branch-comparison/branch-comparison.service";
import { SideMeasurementModule } from "../src/modules/callidescope/modules/comparison/modules/side-measurement/side-measurement.module";
import { SideMeasurementService } from "../src/modules/callidescope/modules/comparison/modules/side-measurement/side-measurement.service";

import type { CompareReferencesArguments } from "../src/modules/callidescope/modules/comparison/modules/branch-comparison/branch-comparison.types";
import type { CallidescopeComparison } from "@callidescope/interface";

/** The configuration file name, of the workspace and of each project. */
const CONFIGURATION = "callidescope.config.js";

/** A project's own configuration, complete as the tool requires. */
export const PROJECT_CONFIGURATION = `export default {
  entryPoints: {
    addresses: [],
    decorators: [],
    includeExports: false,
    includeOrphans: true,
    includeTests: false,
  },
  exclude: [],
  limits: { maximumCallableBreadth: 8, maximumCallableDepth: 9 },
  write: { markdown: undefined, mermaid: undefined },
};
`;

/** The workspace's configuration. */
export const WORKSPACE_CONFIGURATION = `export default {
  excludeFrom: [".callidescopeignore"],
  projectConfigurationPath: "${CONFIGURATION}",
  projectTsconfigPath: "tsconfig.json",
};
`;

/** A repository on a branch off `main`, with the real comparison over it. */
export interface ComparedRepository {
  compare: (
    overrides?: Partial<CompareReferencesArguments>,
  ) => Promise<CallidescopeComparison>;
  git: (...args: string[]) => void;
  remove: (filePath: string) => void;
  root: string;
  /** What each side wrote, as parsed, in the order the sides finished. */
  sides: unknown[];
  write: (files: Record<string, string>) => void;
}

/** A repository on a branch off a `main` holding `files` and the workspace's. */
export async function comparedRepository(
  files: Record<string, string>,
  { processes = false }: { processes?: boolean } = {},
): Promise<ComparedRepository> {
  const root = createTemporaryDirectory("callidescope-compare-test");
  const environment = Object.fromEntries(
    Object.entries(process.env).filter(
      ([name]) => !GIT_LOCATION_VARIABLES.has(name),
    ),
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
  write({
    ".callidescopeignore": "",
    ".gitignore": "node_modules\n",
    [CONFIGURATION]: WORKSPACE_CONFIGURATION,
    ...files,
  });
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
  const sides: unknown[] = [];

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
        configurationPath: CONFIGURATION,
        directories: [],
        workingDirectory: root,
        ...overrides,
      }),
    git,
    remove: (filePath) => {
      rmSync(path.join(root, filePath), { recursive: true });
    },
    root,
    sides,
    write,
  };

  /**
   * Stands in for starting each side's process, running what `src/side.ts` calls.
   * One side at a time, since two processes would share nothing.
   */
  function measureInThisProcess(
    execution: ExecutionService,
    side: SideMeasurementService,
  ): void {
    let previous = Promise.resolve();

    vi.spyOn(execution, "executeAsync").mockImplementation(async (command) => {
      // A side's command ends in its request and output files.
      const [request = "", output = ""] = command.slice(-2);
      const turn = previous.then(async () => side.measure([request, output]));

      previous = turn;
      await turn;
      sides.push(JSON.parse(readFileSync(output, "utf8")));

      return { status: 0, stderr: "", stdout: "", timedOut: false };
    });
  }
}

/** One project's files, whose sources are given. */
export function projectFiles(
  name: string,
  sources: Record<string, string>,
): Record<string, string> {
  return Object.fromEntries(
    Object.entries({
      [CONFIGURATION]: PROJECT_CONFIGURATION,
      "package.json": "{}",
      "tsconfig.json": JSON.stringify({
        compilerOptions: { noLib: true, target: "es2022" },
        include: ["src/**/*.ts"],
      }),
      ...sources,
    }).map(([file, content]) => [`packages/${name}/${file}`, content]),
  );
}
