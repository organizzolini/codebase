import { spawn } from "node:child_process";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  captureOutput,
  createExecutorContext,
  createTaskGraph,
} from "@codebase/testing";

import { spyOnRun } from "../../../testing/run-spies";

import measureBatchExecutor from "./batch-executor";

import type { RunSpies } from "../../../testing/run-spies";
import type { CapturedOutput } from "@codebase/testing";
import type * as ChildProcessModule from "node:child_process";

vi.mock("node:child_process", async (importOriginal) => ({
  ...(await importOriginal<typeof ChildProcessModule>()),
  spawn: vi.fn<typeof spawn>(),
}));

/** The configuration every task without one of its own is judged against. */
const OPTIONS = { configuration: "codependix.config.ts" };

describe(measureBatchExecutor, () => {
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

    await measureBatchExecutor(
      createTaskGraph("codependix-measure", ["alpha", "beta"]),
      {},
      OPTIONS,
      createExecutorContext(),
    );

    expect(run.measureWorkspace).toHaveBeenCalledExactlyOnceWith(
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

    await measureBatchExecutor(
      createTaskGraph("codependix-measure", ["alpha", "beta"]),
      { "alpha:codependix-measure": { configuration: "alpha.config.ts" } },
      { configuration: "overrides.config.ts" },
      createExecutorContext(),
    );

    expect(
      run.measureWorkspace.mock.calls
        .map(([options]) => options.config)
        .toSorted(),
    ).toStrictEqual(
      [
        path.resolve("/workspace", "alpha.config.ts"),
        path.resolve("/workspace", "overrides.config.ts"),
      ].toSorted(),
    );
  });

  it("fails a task whose configuration cannot be resolved without losing its peers", async () => {
    expect.hasAssertions();

    const results = await measureBatchExecutor(
      createTaskGraph("codependix-measure", ["alpha", "beta"]),
      { "alpha:codependix-measure": { configuration: "" } },
      OPTIONS,
      createExecutorContext(),
    );

    expect(results["alpha:codependix-measure"]?.success).toBe(false);
    expect(results["beta:codependix-measure"]?.success).toBe(true);
  });

  it("closes its context once, even when a project fails", async () => {
    expect.hasAssertions();

    const results = await measureBatchExecutor(
      createTaskGraph("codependix-measure", [
        "alpha",
        "bad-beta",
        "crash-gamma",
      ]),
      {},
      OPTIONS,
      createExecutorContext(),
    );

    expect(results["bad-beta:codependix-measure"]?.success).toBe(false);
    expect(run.opened()).toBe(1);
    expect(run.closed()).toBe(1);
  });

  it("closes its context once when a run fails to the end", async () => {
    expect.hasAssertions();

    run.measureWorkspace.mockRejectedValue(new Error("the run itself broke"));

    await expect(
      measureBatchExecutor(
        createTaskGraph("codependix-measure", ["alpha"]),
        {},
        OPTIONS,
        createExecutorContext(),
      ),
    ).rejects.toThrow("the run itself broke");
    expect(run.closed()).toBe(1);
  });

  it("makes no run, and still closes its context, for a batch that settles every task itself", async () => {
    expect.hasAssertions();

    await measureBatchExecutor(
      createTaskGraph("codependix-measure", ["alpha"]),
      { "alpha:codependix-measure": { configuration: "" } },
      OPTIONS,
      createExecutorContext(),
    );

    expect(run.measureWorkspace).not.toHaveBeenCalled();
    expect(run.closed()).toBe(1);
  });

  it("returns a verdict for every task", async () => {
    expect.hasAssertions();

    const results = await measureBatchExecutor(
      createTaskGraph("codependix-measure", ["alpha", "bad-beta"]),
      {},
      OPTIONS,
      createExecutorContext(),
    );

    expect(results["alpha:codependix-measure"]).toStrictEqual({
      success: true,
      terminalOutput: "",
    });
    expect(results["bad-beta:codependix-measure"]?.success).toBe(false);
  });

  it("prints a failed task's report under its id, and nothing for a passing one", async () => {
    expect.hasAssertions();

    await measureBatchExecutor(
      createTaskGraph("codependix-measure", ["alpha", "bad-beta"]),
      {},
      OPTIONS,
      createExecutorContext(),
    );

    // Nx stores a batch task's output but never prints it, so without this a
    // failed gate would be a red task that does not say which rule broke.
    const printed = output.stdout();

    expect(printed).toContain("bad-beta:codependix-measure");
    expect(printed).toContain("a-is-a-leaf");
    expect(printed).not.toContain("alpha:codependix-measure");
  });
});
