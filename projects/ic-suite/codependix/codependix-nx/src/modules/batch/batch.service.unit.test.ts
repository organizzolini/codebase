import path from "node:path";

import { ConfigurationModule } from "@codependix/input";
import { BoundaryReportModule } from "@codependix/output";
import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { cleanRun, violation } from "../../../testing/run-spies";
import { GateService } from "../gate/gate.service";
import { PluginModule } from "../plugin/plugin.module";

import { BatchService } from "./batch.service";

import type { GateOptions } from "../gate/gate.types";
import type { PlannedRun, RunGateBatchTask } from "./batch.types";
import type { MeasureRun } from "@codependix/core";

/** The testing module a batch service is built in. */
const MODULE = {
  imports: [BoundaryReportModule, ConfigurationModule, PluginModule],
  providers: [GateService],
};

/** A run that judged `projects` and found `violations`. */
function buildRun(
  projects: string[],
  violations: ReturnType<typeof violation>[] = [],
): MeasureRun {
  return {
    ...cleanRun(projects),
    boundaryOutcome: {
      failures: [],
      judgedLevels: ["nxProjects"],
      judgedProjects: [{ level: "nxProjects", projects }],
      unjudgedLevels: [],
      violations,
    },
  };
}

/** A task of the batch: `project`'s own gate, over the shared configuration unless it brings one. */
function buildTask(
  project: string,
  overrides: Partial<RunGateBatchTask> = {},
): RunGateBatchTask {
  return {
    cached: false,
    configurationPath: "codependix.config.ts",
    id: `${project}:codependix-measure`,
    options: {} satisfies GateOptions,
    project,
    ...overrides,
  };
}

/** The run a planned batch makes for the tasks of one project. */
function runOf(runs: PlannedRun[], project: string): PlannedRun | undefined {
  return runs.find(({ tasks }) =>
    tasks.some((task) => task.project === project),
  );
}

describe(BatchService, () => {
  let service: BatchService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(BatchService, MODULE));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(BatchService, MODULE);

    expect(instance).toBeInstanceOf(BatchService);
  });

  describe("describeError", () => {
    it("gives an error's message", () => {
      expect(service.describeError(new Error("spawn ENOENT"))).toBe(
        "spawn ENOENT",
      );
    });

    it.each([
      ["a string", "boom", "boom"],
      ["a number", 7, "7"],
      ["an object with no message", { code: 1 }, "[object Object]"],
    ])(
      "describes %s that was thrown in place of an error",
      (_name, thrown, expected) => {
        expect(service.describeError(thrown)).toBe(expected);
      },
    );
  });

  describe("planRuns", () => {
    it("judges every own-project task from one run, over their projects together", () => {
      expect.hasAssertions();

      const { runs, settled } = service.planRuns({
        tasks: [buildTask("alpha"), buildTask("beta")],
        workspaceRoot: "/workspace",
      });

      expect(settled).toStrictEqual({});
      expect(runs).toHaveLength(1);
      expect(runs[0]).toMatchObject({
        options: {
          check: "boundaries",
          config: path.resolve("/workspace", "codependix.config.ts"),
          dependencies: true,
          directory: "/workspace",
          projects: "alpha,beta",
        },
        shared: true,
      });
    });

    it("keeps tasks that differ in dependencies in runs of their own", () => {
      expect.hasAssertions();

      const { runs } = service.planRuns({
        tasks: [
          buildTask("alpha"),
          buildTask("beta", { options: { dependencies: false } }),
        ],
        workspaceRoot: "/workspace",
      });

      expect(runs.map(({ options }) => options.dependencies)).toStrictEqual([
        true,
        false,
      ]);
    });

    it("keeps tasks on different configuration files in runs of their own", () => {
      expect.hasAssertions();

      const { runs } = service.planRuns({
        tasks: [
          buildTask("alpha"),
          buildTask("beta", { configurationPath: "other.config.ts" }),
        ],
        workspaceRoot: "/workspace",
      });

      expect(
        runs.map(({ options }) => path.basename(options.config ?? "")),
      ).toStrictEqual(["codependix.config.ts", "other.config.ts"]);
    });

    it("runs a task that judges other projects on its own, outside the batch", () => {
      expect.hasAssertions();

      const { runs } = service.planRuns({
        tasks: [
          buildTask("alpha"),
          buildTask("beta", {
            options: { projects: ["gamma", "delta"], tags: ["type:package"] },
          }),
        ],
        workspaceRoot: "/workspace",
      });

      expect(runOf(runs, "alpha")).toMatchObject({
        options: { projects: "alpha" },
        shared: true,
      });
      expect(runOf(runs, "beta")).toMatchObject({
        options: { projects: "gamma,delta", tags: "type:package" },
        shared: false,
      });
    });

    it("fails a cached task that judges other projects without failing its peers", () => {
      expect.hasAssertions();

      const { runs, settled } = service.planRuns({
        tasks: [
          buildTask("alpha"),
          buildTask("beta", { cached: true, options: { tags: ["a"] } }),
        ],
        workspaceRoot: "/workspace",
      });

      expect(settled["beta:codependix-measure"]?.success).toBe(false);
      expect(settled["beta:codependix-measure"]?.terminalOutput).toContain(
        "cache: false",
      );
      expect(runs).toHaveLength(1);
    });

    it("settles a task whose selection cannot be read, without throwing", () => {
      expect.hasAssertions();

      const task = buildTask("alpha");
      const { runs, settled } = service.planRuns({
        tasks: [
          {
            ...task,
            get options(): GateOptions {
              throw new Error("unreadable");
            },
          },
        ],
        workspaceRoot: "/workspace",
      });

      expect(runs).toStrictEqual([]);
      expect(settled[task.id]).toStrictEqual({
        success: false,
        terminalOutput: "unreadable",
      });
    });

    it("plans no run for a batch of no tasks", () => {
      expect.hasAssertions();

      expect(
        service.planRuns({ tasks: [], workspaceRoot: "/workspace" }),
      ).toStrictEqual({
        runs: [],
        settled: {},
      });
    });
  });

  describe("settleRun", () => {
    const tasks = [buildTask("alpha"), buildTask("beta"), buildTask("gamma")];
    const planned: PlannedRun = {
      options: { check: "boundaries" },
      shared: true,
      tasks,
    };

    it("passes every task when nothing was found", () => {
      expect.hasAssertions();

      const results = service.settleRun({
        planned,
        run: buildRun(["alpha", "beta", "gamma"]),
      });

      expect(Object.values(results)).toStrictEqual([
        { success: true, terminalOutput: "" },
        { success: true, terminalOutput: "" },
        { success: true, terminalOutput: "" },
      ]);
    });

    it("says at which levels a passing or failing task's own project had no graph", () => {
      const run = buildRun(["alpha", "beta"], [violation(["beta"])]);
      const { runs } = service.planRuns({
        tasks: [buildTask("alpha"), buildTask("beta")],
        workspaceRoot: "/workspace",
      });
      const [planned] = runs;
      const { boundaryOutcome } = run;
      if (planned === undefined || boundaryOutcome === undefined) {
        throw new Error("expected one run that judged boundaries");
      }

      const verdicts = service.settleRun({
        planned,
        run: {
          ...run,
          boundaryOutcome: {
            ...boundaryOutcome,
            failures: [
              {
                error: "boom",
                level: "python",
                projects: ["alpha"],
                verdict: "fail",
              },
            ],
            judgedProjects: [
              { level: "nestjsModules", projects: [] },
              { level: "nxProjects", projects: ["alpha", "beta"] },
              { level: "python", projects: ["alpha"] },
            ],
          },
        },
      });

      expect(verdicts["alpha:codependix-measure"]?.success).toBe(false);
      expect(verdicts["alpha:codependix-measure"]?.terminalOutput).toContain(
        "Judged nothing at nestjsModules, where there is no graph for alpha.\n",
      );
      expect(verdicts["beta:codependix-measure"]?.terminalOutput).toContain(
        "Judged nothing at nestjsModules, python, where there is no graph for beta.\n",
      );
    });

    it("fails only the task a finding is charged to, with its own report", () => {
      expect.hasAssertions();

      const results = service.settleRun({
        planned,
        run: buildRun(["alpha", "beta", "gamma"], [violation(["beta"])]),
      });

      expect(results["alpha:codependix-measure"]?.success).toBe(true);
      expect(results["gamma:codependix-measure"]?.success).toBe(true);
      expect(results["beta:codependix-measure"]?.success).toBe(false);
      expect(results["beta:codependix-measure"]?.terminalOutput).toContain(
        "a-is-a-leaf",
      );
    });

    it("fails every task a finding is charged to together, and only those", () => {
      expect.hasAssertions();

      const results = service.settleRun({
        planned,
        run: buildRun(
          ["alpha", "beta", "gamma"],
          [violation(["alpha", "gamma"])],
        ),
      });

      expect(
        Object.fromEntries(
          Object.entries(results).map(([id, { success }]) => [id, success]),
        ),
      ).toStrictEqual({
        "alpha:codependix-measure": false,
        "beta:codependix-measure": true,
        "gamma:codependix-measure": false,
      });
    });

    it("passes a task when the only finding is a note on a project outside the batch", () => {
      expect.hasAssertions();

      const results = service.settleRun({
        planned,
        run: buildRun(
          ["alpha", "beta", "gamma"],
          [violation(["outsider"], "note")],
        ),
      });

      expect(Object.values(results).every(({ success }) => success)).toBe(true);
    });

    it("fails every task when the run was refused, stopped, or made no boundary pass", () => {
      expect.hasAssertions();

      const base = buildRun(["alpha", "beta", "gamma"]);

      for (const run of [
        {
          ...base,
          rejection: { kind: "command-line" as const, reasons: ["no way"] },
        },
        { ...base, failure: { error: new Error("it broke") } },
        { ...base, boundaryOutcome: undefined },
      ]) {
        const results = service.settleRun({ planned, run });

        expect(
          Object.values(results).map(({ success }) => success),
        ).toStrictEqual([false, false, false]);
      }
    });

    it("fails every task when the run failed but charged none of them", () => {
      expect.hasAssertions();

      const results = service.settleRun({
        planned,
        run: buildRun(["alpha"], [violation(["stranger"])]),
      });

      expect(
        Object.values(results).map(({ success }) => success),
      ).toStrictEqual([false, false, false]);
      expect(results["alpha:codependix-measure"]?.terminalOutput).toContain(
        "charged no finding to a project judged here",
      );
    });

    it("gives a task judging other projects the verdict of its whole run", () => {
      expect.hasAssertions();

      const alone: PlannedRun = {
        options: { check: "boundaries" },
        shared: false,
        tasks: [buildTask("alpha")],
      };

      expect(
        service.settleRun({
          planned: alone,
          run: buildRun(["gamma"], [violation(["gamma"])]),
        })["alpha:codependix-measure"]?.success,
      ).toBe(false);
      expect(
        service.settleRun({ planned: alone, run: buildRun(["gamma"]) })[
          "alpha:codependix-measure"
        ],
      ).toStrictEqual({ success: true, terminalOutput: "" });
    });
  });

  describe("a write task", () => {
    const writing = { ...buildTask("alpha"), options: { write: true } };

    it("runs alone, writing, and shares no run", () => {
      expect.hasAssertions();

      const { runs } = service.planRuns({
        tasks: [writing, buildTask("beta")],
        workspaceRoot: "/workspace",
      });

      expect(
        runs.map(({ options, shared }) => [options.write, shared]),
      ).toStrictEqual([
        [undefined, true],
        [true, false],
      ]);
    });

    it("is judged by what it wrote", () => {
      expect.hasAssertions();

      expect(
        service.settleRun({
          planned: {
            options: { write: true },
            shared: false,
            tasks: [writing],
          },
          run: {
            ...buildRun(["alpha"]),
            boundaryOutcome: undefined,
            exportRun: {
              combinedGraphs: {},
              outcome: { failures: [], results: [] },
            },
          },
        })["alpha:codependix-measure"]?.success,
      ).toBe(true);
    });
  });
});
