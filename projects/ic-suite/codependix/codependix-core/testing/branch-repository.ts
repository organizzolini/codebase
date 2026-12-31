import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, rmSync } from "node:fs";
import path from "node:path";

import { vi } from "vitest";

import { ExecutionService, GIT_LOCATION_VARIABLES } from "@codebase/processes";
import { createTemporaryDirectory, writeFileTree } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { NeighborhoodService } from "../src/modules/neighborhood/neighborhood.service";
import { ComparisonService } from "../src/modules/run/modules/comparison/comparison.service";
import { BranchComparisonModule } from "../src/modules/run/modules/comparison/modules/branch-comparison/branch-comparison.module";
import { BranchComparisonService } from "../src/modules/run/modules/comparison/modules/branch-comparison/branch-comparison.service";
import { SideMeasurementModule } from "../src/modules/run/modules/comparison/modules/side-measurement/side-measurement.module";
import { SideMeasurementService } from "../src/modules/run/modules/comparison/modules/side-measurement/side-measurement.service";

import {
  FIXTURE_CONFIGURATION,
  linkPackages,
  workspaceFiles,
} from "./measured-workspace";
import { projectGraphOf } from "./project-graph";

import type { CompareReferencesArguments } from "../src/modules/run/modules/comparison/modules/branch-comparison/branch-comparison.types";
import type { FixtureProject } from "./measured-workspace";
import type { CodependixComparison } from "@codependix/interface";

/** A repository on a branch off `main`, with a real comparison. */
export interface ComparedRepository {
  compare: (
    overrides?: Partial<CompareReferencesArguments>,
  ) => Promise<CodependixComparison>;
  git: (...args: string[]) => void;
  remove: (filePath: string) => void;
  root: string;
  write: (files: Record<string, string>) => void;
}

/** A repository on a branch off a `main` holding the projects. */
export async function comparedRepository(
  projects: Readonly<Record<string, FixtureProject>>,
  {
    files = {},
    processes = false,
  }: { files?: Record<string, string>; processes?: boolean } = {},
): Promise<ComparedRepository> {
  const root = createTemporaryDirectory("codependix-compare-test");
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
  write({
    ".gitignore": "node_modules\n.nx\n",
    [FIXTURE_CONFIGURATION]: JSON.stringify({
      projectConfigurationPath: FIXTURE_CONFIGURATION,
      projectTsconfigPath: "tsconfig.json",
    }),
    "nx.json": "{}",
    ...workspaceFiles(projects),
    ...files,
  });
  git("add", "--all");
  git("commit", "--message", "main");
  git("switch", "--create", "branch");
  // Linking a side needs the checkout installed.
  linkPackages(root);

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
      module.get(NeighborhoodService, { strict: false }),
      module.get(SideMeasurementService, { strict: false }),
    );
  }

  return {
    compare: async (overrides = {}) =>
      service.compareReferences({
        base: "main",
        configurationPath: FIXTURE_CONFIGURATION,
        workingDirectory: root,
        ...overrides,
      }),
    git,
    remove: (filePath) => {
      rmSync(path.join(root, filePath), { recursive: true });
    },
    root,
    write,
  };
}

/** Runs each side here, one at a time, on the graph Nx would read. */
function measureInThisProcess(
  execution: ExecutionService,
  neighborhood: NeighborhoodService,
  side: SideMeasurementService,
): void {
  let previous = Promise.resolve();

  vi.spyOn(execution, "executeAsync").mockImplementation(async (command) => {
    // A side's command ends in its request and output files.
    const [request = "", output = ""] = command.slice(-2);
    const turn = previous.then(async () => {
      const { workspaceRoot } = JSON.parse(readFileSync(request, "utf8")) as {
        workspaceRoot: string;
      };
      vi.spyOn(neighborhood, "readProjectGraph").mockResolvedValue(
        projectGraphOf(readProjects(workspaceRoot)),
      );
      await side.measure([request, output]);
    });

    previous = turn;
    await turn;

    return { status: 0, stderr: "", stdout: "", timedOut: false };
  });
}

/** The projects at the root and anywhere under `packages/`, as each `project.json` says. */
function readProjects(root: string): Record<string, FixtureProject> {
  const packages = path.join(root, "packages");

  return Object.fromEntries(
    [
      root,
      ...readdirSync(packages, { encoding: "utf8", recursive: true }).map(
        (name) => path.join(packages, name),
      ),
    ]
      .map((folder) => path.join(folder, "project.json"))
      .filter((manifest) => existsSync(manifest))
      .map((manifest) => {
        const { implicitDependencies, name, tags } = JSON.parse(
          readFileSync(manifest, "utf8"),
        ) as { implicitDependencies: string[]; name: string; tags: string[] };

        return [
          name,
          {
            dependencies: implicitDependencies,
            files: {},
            root: path.relative(root, path.dirname(manifest)) || ".",
            tags,
          },
        ];
      }),
  );
}
