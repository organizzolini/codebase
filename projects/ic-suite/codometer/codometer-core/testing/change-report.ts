import path from "node:path";

import { ConfigurationService } from "@codometer/input";
import { vi } from "vitest";

import { ExecutionService } from "@codebase/processes";
import { loadTypescriptInChildren } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ChangesModule } from "../src/modules/changes/changes.module";
import { ChangesService } from "../src/modules/changes/changes.service";
import { LinesService } from "../src/modules/changes/modules/classification/modules/lines/lines.service";
import { SideMeasurementModule } from "../src/modules/changes/modules/side-measurement/side-measurement.module";
import { SideMeasurementService } from "../src/modules/changes/modules/side-measurement/side-measurement.service";
import { MeasureService } from "../src/modules/measure/measure.service";
import { DestinationsService } from "../src/modules/run/modules/destinations/destinations.service";
import { ReportService } from "../src/modules/run/modules/report/report.service";

import { createRepository, type Repository } from "./branch-scenario";

import type { ReportChangesArguments } from "../src/modules/changes/changes.types";
import type {
  CodometerChangeReport,
  CodometerReport,
  ProjectMetrics,
} from "@codometer/interface";

/** For tests that run git, or start a process for each side, which loads its TypeScript from source. */
export const PROCESSES = { timeout: 30_000 };

/** A budget of three words, breached by every comment longer than that. */
const budget = (language: string): object => ({
  comment: { language, maximumWords: 3 },
  label: `${language} budget`,
});

/** A project's own configuration; `custom` adds counters to its budgets. */
export const projectConfiguration = (
  custom: object[] = [],
  extra: object = {},
): string =>
  JSON.stringify({
    custom: [budget("typescript"), budget("python"), ...custom],
    defaultInput: "codebase",
    format: "markdown",
    limits: [{ metric: "custom.typescript budget", value: 0 }],
    outputs: [{ path: "codometer-report.json", type: "json" }],
    python: {
      // Each run says which folder it ran in, beside the projects.
      command: `sh -c 'pwd >> ../python.log; exec python3 "$0" "$@"'`,
    },
    ...extra,
  });

/** The top configuration, which declares the change types. */
export const topConfiguration = (extra: object = {}): string =>
  JSON.stringify({
    changes: {
      projects: {
        configuration: "codometer.config.json",
        marker: "**/project.json",
      },
      types: [
        {
          emoji: "🧱",
          files: "**/*.module.ts",
          label: "module",
          plural: "modules",
        },
        {
          emoji: "🗄️",
          extent: "declaration",
          files: "**/*.entities.ts",
          label: "entity",
          name: { from: "declaration" },
          plural: "entities",
          selector: "ClassDeclaration",
        },
      ],
    },
    custom: [{ label: "Root Modules", patterns: ["**/*.module.ts"] }],
    format: "markdown",
    ...extra,
  });

/** Two projects on `main`, `alpha` holding TypeScript and Python. */
export const TWO_PROJECTS: Record<string, string> = {
  "alpha/codometer.config.json": projectConfiguration(),
  "alpha/project.json": "{}",
  "alpha/src/one.ts": "// one two three four five\nexport const one = 1;\n",
  "alpha/tool.py": "# one two three four five\nVALUE = 1\n",
  "beta/codometer.config.json": projectConfiguration(),
  "beta/project.json": "{}",
  "beta/src/two.ts": "export const two = 2;\n",
  "codometer.config.json": topConfiguration(),
};

/** A branch of a repository, and what `report` says of it. */
export interface ReportedRepository extends Repository {
  compare: (
    overrides?: Partial<ReportChangesArguments>,
  ) => ReturnType<ChangesService["report"]>;
  configurations: ConfigurationService;
  destinations: DestinationsService;
  measurement: MeasureService;
  report: (
    overrides?: Partial<ReportChangesArguments>,
  ) => Promise<CodometerChangeReport>;
  reports: ReportService;
}

/** How `report` measures the two sides. */
export interface ReportedRepositoryOptions {
  /** Starts a real process for each side. */
  processes?: boolean;
}

/** The metrics of one project. */
export function projectOf(
  metrics: ProjectMetrics[],
  project: string,
): ProjectMetrics | undefined {
  return metrics.find((each) => each.project === project);
}

/** A repository on a branch off a `main` holding `files`, with the real services over it. */
export async function reportedRepository(
  files: Record<string, string> = TWO_PROJECTS,
  { processes = false }: ReportedRepositoryOptions = {},
): Promise<ReportedRepository> {
  loadTypescriptInChildren(
    path.resolve(import.meta.dirname, "../configuration/tsconfig.json"),
  );
  const repository = createRepository(files);
  // The class under test needs a module to sit in; this one needs nothing.
  const { module } = await buildTestingModule(LinesService, {
    imports: [ChangesModule, SideMeasurementModule],
  });
  const changes = module.get(ChangesService, { strict: false });

  if (!processes) {
    measureInThisProcess(
      module.get(ExecutionService, { strict: false }),
      module.get(SideMeasurementService, { strict: false }),
    );
  }

  const compare: ReportedRepository["compare"] = async (overrides = {}) =>
    changes.report({
      base: "main",
      baselineDirectory: undefined,
      configurationPath: "codometer.config.json",
      head: undefined,
      workingDirectory: repository.root,
      ...overrides,
    });

  return {
    ...repository,
    compare,
    configurations: module.get(ConfigurationService, { strict: false }),
    destinations: module.get(DestinationsService, { strict: false }),
    measurement: module.get(MeasureService, { strict: false }),
    report: async (overrides) => {
      const { report } = await compare(overrides);

      return report;
    },
    reports: module.get(ReportService, { strict: false }),
  };
}

/** The value one side of a project's metrics gives a metric. */
export function valueOf(
  report: CodometerReport | undefined,
  metric: string,
): number | undefined {
  return report?.targets
    .flatMap((target) => target.metrics)
    .find((each) => each.path === metric)?.value;
}

/**
 * Stands in for starting each side's process, running what `src/side.ts` calls.
 * Sides still exchange JSON files, read through their schemas.
 */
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
