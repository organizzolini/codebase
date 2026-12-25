import { createRequire } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";

import { ConfigurationService } from "@codometer/input";
import { vi } from "vitest";

import { SidesService } from "@codebase/processes";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ChangesModule } from "../src/modules/changes/changes.module";
import { ChangesService } from "../src/modules/changes/changes.service";
import { ProjectsService } from "../src/modules/changes/modules/projects/projects.service";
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

/**
 * Gives the side processes, started from source, a TypeScript loader by path: the test repositories can resolve no package.
 */
export function loadTypescriptInSides(): void {
  // Its `./esm-register` export answers `import` alone, which `require.resolve` does not ask for.
  const loader = path.resolve(
    createRequire(import.meta.url).resolve("@swc-node/register"),
    "../esm/esm-register.mjs",
  );

  vi.stubEnv("NODE_OPTIONS", `--import=${pathToFileURL(loader).href}`);
  vi.stubEnv(
    "SWC_NODE_PROJECT",
    path.resolve(import.meta.dirname, "../configuration/tsconfig.json"),
  );
}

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
      command: `sh -c 'pwd >> ../python.log; exec python3 "$0"'`,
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
  /** Measures both sides in this process, so a test's spy reaches them. */
  measureInThisProcess: () => void;
  measurement: MeasureService;
  report: (
    overrides?: Partial<ReportChangesArguments>,
  ) => Promise<CodometerChangeReport>;
  reports: ReportService;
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
): Promise<ReportedRepository> {
  loadTypescriptInSides();
  const repository = createRepository(files);
  // The class under test needs a module to sit in; this one needs nothing.
  const { module } = await buildTestingModule(ProjectsService, {
    imports: [ChangesModule, SideMeasurementModule],
  });
  const changes = module.get(ChangesService, { strict: false });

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
    measureInThisProcess: () => {
      const side = module.get(SideMeasurementService, { strict: false });
      const sides = module.get(SidesService, { strict: false });

      vi.spyOn(sides, "run").mockImplementation(async ({ branch, command }) => {
        const ended = { status: 0, stderr: "", stdout: "", timedOut: false };

        for (const snapshot of [branch.before, branch.after]) {
          const line = command(snapshot);

          if (line !== undefined) {
            await side.measure(line.slice(-2));
          }
        }

        return { after: ended, before: ended };
      });
    },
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
