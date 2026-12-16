import { spawn } from "node:child_process";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { captureOutput } from "@codebase/testing";

import { spyOnRun } from "../../../testing/run-spies";

import gateBatchExecutor from "./batch-executor";

import type { RunSpies } from "../../../testing/run-spies";
import type { CapturedOutput } from "@codebase/testing";
import type { ExecutorContext, TaskGraph } from "@nx/devkit";
import type * as ChildProcessModule from "node:child_process";

vi.mock("../../modules/gate/gate-transpiler.utilities", () => ({
  registerTranspiler: (): (() => void) => vi.fn<() => void>(),
}));

vi.mock("node:child_process", async (importOriginal) => ({
  ...(await importOriginal<typeof ChildProcessModule>()),
  spawn: vi.fn<typeof spawn>(),
}));

/** The configuration every task without one of its own is judged against. */
const OPTIONS = { configuration: "codependix.config.ts" };

/** A context whose graph says which projects' gate target is cached. */
function buildContext(cachedProjects: string[]): ExecutorContext {
  return {
    cwd: "/workspace",
    isVerbose: false,
    nxJsonConfiguration: {},
    projectGraph: {
      dependencies: {},
      nodes: Object.fromEntries(
        cachedProjects.map((project) => [
          project,
          {
            data: {
              root: `packages/${project}`,
              targets: { "codependix-bound": { cache: true } },
            },
            name: project,
            type: "lib",
          },
        ]),
      ),
    },
    projectsConfigurations: { projects: {}, version: 2 },
    root: "/workspace",
  };
}

/** A task graph of one `codependix-bound` task for each named project. */
function buildTaskGraph(projectNames: string[]): TaskGraph {
  return {
    continuousDependencies: {},
    dependencies: {},
    roots: [],
    tasks: Object.fromEntries(
      projectNames.map((project) => [
        `${project}:codependix-bound`,
        {
          cache: true,
          id: `${project}:codependix-bound`,
          outputs: [],
          overrides: {},
          parallelism: true,
          target: { project, target: "codependix-bound" },
        },
      ]),
    ),
  };
}

describe(gateBatchExecutor, () => {
  let output: CapturedOutput;
  let run: RunSpies;

  beforeEach(() => {
    output = captureOutput();
    run = spyOnRun();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("judges the tasks that share a configuration from one in-process run, never spawning a command line", async () => {
    expect.hasAssertions();

    await gateBatchExecutor(
      buildTaskGraph(["alpha", "beta"]),
      {},
      OPTIONS,
      buildContext([]),
    );

    expect(run.mapWorkspace).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({
        check: "boundaries",
        config: path.resolve("/workspace", "codependix.config.ts"),
        projects: "alpha,beta",
      }),
      "/workspace",
    );
    expect(spawn).not.toHaveBeenCalled();
  });

  it("gives each task its own options, and a task Nx gave none the run's overrides", async () => {
    expect.hasAssertions();

    await gateBatchExecutor(
      buildTaskGraph(["alpha", "beta"]),
      { "alpha:codependix-bound": { configuration: "alpha.config.ts" } },
      { configuration: "overrides.config.ts" },
      buildContext([]),
    );

    expect(
      run.mapWorkspace.mock.calls.map(([options]) => options.config).toSorted(),
    ).toStrictEqual(
      [
        path.resolve("/workspace", "alpha.config.ts"),
        path.resolve("/workspace", "overrides.config.ts"),
      ].toSorted(),
    );
  });

  it("fails a task whose configuration cannot be resolved without losing its peers", async () => {
    expect.hasAssertions();

    const results = await gateBatchExecutor(
      buildTaskGraph(["alpha", "beta"]),
      { "alpha:codependix-bound": { configuration: "" } },
      OPTIONS,
      buildContext([]),
    );

    expect(results["alpha:codependix-bound"]?.success).toBe(false);
    expect(results["beta:codependix-bound"]?.success).toBe(true);
  });

  it("closes its context once, even when a project fails", async () => {
    expect.hasAssertions();

    const results = await gateBatchExecutor(
      buildTaskGraph(["alpha", "bad-beta", "crash-gamma"]),
      {},
      OPTIONS,
      buildContext([]),
    );

    expect(results["bad-beta:codependix-bound"]?.success).toBe(false);
    expect(run.opened()).toBe(1);
    expect(run.closed()).toBe(1);
  });

  it("closes its context once when a run fails to the end", async () => {
    expect.hasAssertions();

    run.mapWorkspace.mockRejectedValue(new Error("the run itself broke"));

    await expect(
      gateBatchExecutor(
        buildTaskGraph(["alpha"]),
        {},
        OPTIONS,
        buildContext([]),
      ),
    ).rejects.toThrow("the run itself broke");
    expect(run.closed()).toBe(1);
  });

  it("makes no run, and still closes its context, for a batch that settles every task itself", async () => {
    expect.hasAssertions();

    await gateBatchExecutor(
      buildTaskGraph(["alpha"]),
      { "alpha:codependix-bound": { configuration: "" } },
      OPTIONS,
      buildContext([]),
    );

    expect(run.mapWorkspace).not.toHaveBeenCalled();
    expect(run.closed()).toBe(1);
  });

  it("returns a verdict for every task", async () => {
    expect.hasAssertions();

    const results = await gateBatchExecutor(
      buildTaskGraph(["alpha", "bad-beta"]),
      {},
      OPTIONS,
      buildContext([]),
    );

    expect(results["alpha:codependix-bound"]).toStrictEqual({
      success: true,
      terminalOutput: "",
    });
    expect(results["bad-beta:codependix-bound"]?.success).toBe(false);
  });

  it("prints a failed task's report under its id, and nothing for a passing one", async () => {
    expect.hasAssertions();

    await gateBatchExecutor(
      buildTaskGraph(["alpha", "bad-beta"]),
      {},
      OPTIONS,
      buildContext([]),
    );

    // Nx stores a batch task's output but never prints it, so without this a
    // failed gate would be a red task that does not say which rule broke.
    const printed = output.stdout();

    expect(printed).toContain("bad-beta:codependix-bound");
    expect(printed).toContain("a-is-a-leaf");
    expect(printed).not.toContain("alpha:codependix-bound");
  });
});
