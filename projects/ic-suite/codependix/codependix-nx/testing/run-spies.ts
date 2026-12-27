import { RunService } from "@codependix/core";
import { NestFactory } from "@nestjs/core";
import { vi } from "vitest";

import type { MeasureRun } from "@codependix/core";
import type { MeasureCommandOptions } from "@codependix/interface";
import type { BoundaryViolation } from "@codependix/output";
import type { INestApplicationContext } from "@nestjs/common";
import type { MockInstance } from "vitest";

/** The real boot, kept before any spy replaces it. */
const create = NestFactory.createApplicationContext.bind(NestFactory);

/** The run's `measureWorkspace`, spied on, and its contexts' counts. */
export interface RunSpies {
  /** How many contexts were closed. */
  readonly closed: () => number;
  /** Every call the run's `measureWorkspace` received. */
  readonly measureWorkspace: MockInstance<RunService["measureWorkspace"]>;
  /** How many contexts were booted. */
  readonly opened: () => number;
}

/** A run that judged `projects` and found nothing. */
export function cleanRun(projects: readonly string[]): MeasureRun {
  return {
    boundaryOutcome: {
      failures: [],
      judgedLevels: ["nxProjects"],
      judgedProjects: [{ level: "nxProjects", projects }],
      unjudgedLevels: [],
      violations: [],
    },
    exportRun: undefined,
    failure: undefined,
    rejection: undefined,
    selectedProjects: projects.map((name) => ({ name })),
    unmatched: undefined,
  };
}

/**
 * Judges `--projects` names: `bad` is charged or fails writing, `silent` makes no pass.
 */
export function judge(options: MeasureCommandOptions): MeasureRun {
  const projects = (options.projects ?? "").split(",");
  const run = cleanRun(projects);

  if (projects.some((project) => project.includes("crash"))) {
    return { ...run, failure: { error: new Error("something broke") } };
  }

  if (projects.some((project) => project.includes("reject"))) {
    return {
      ...run,
      rejection: {
        kind: "command-line",
        reasons: ["the command line was refused"],
      },
    };
  }

  if (options.write === true && !options.projects?.includes("silent")) {
    return {
      ...run,
      boundaryOutcome: undefined,
      exportRun: {
        combinedGraphs: {},
        outcome: {
          failures: projects
            .filter((project) => project.includes("bad"))
            .map((projectName) => ({ error: "no anchor", projectName })),
          results: [],
        },
      },
    };
  }

  if (projects.some((project) => project.includes("silent"))) {
    return { ...run, boundaryOutcome: undefined };
  }

  return {
    ...run,
    boundaryOutcome: {
      failures: [],
      judgedLevels: ["nxProjects"],
      judgedProjects: [{ level: "nxProjects", projects }],
      unjudgedLevels: [],
      violations: projects
        .filter((project) => project.includes("bad"))
        .map((project) => violation([project])),
    },
  };
}

/**
 * Stands in for the run's `measureWorkspace` with `judge` and counts the contexts the
 * code under test opens and closes around it.
 */
export function spyOnRun(): RunSpies {
  const contexts: INestApplicationContext[] = [];
  const closes = vi.fn<() => void>();

  vi.spyOn(NestFactory, "createApplicationContext").mockImplementation(
    async (...parameters: Parameters<typeof create>) => {
      const context = await create(...parameters);
      const close = context.close.bind(context);

      vi.spyOn(context, "close").mockImplementation(async () => {
        closes();
        await close();
      });
      contexts.push(context);

      return context;
    },
  );

  const measureWorkspace = vi
    .spyOn(RunService.prototype, "measureWorkspace")
    .mockImplementation(
      async (options) => await Promise.resolve(judge(options)),
    );

  return {
    closed: () => closes.mock.calls.length,
    measureWorkspace,
    opened: () => contexts.length,
  };
}

/** A violation charged to `projects`, judged as `verdict`. */
export function violation(
  projects: readonly string[],
  verdict: "fail" | "note" = "fail",
): BoundaryViolation & { verdict: "fail" | "note" } {
  return {
    cycle: undefined,
    level: "nxProjects",
    message: `${projects.join("+")} breaks a-is-a-leaf`,
    projects,
    rule: "a-is-a-leaf",
    scope: "workspace",
    source: projects[0] ?? "",
    target: "b",
    verdict,
  };
}
