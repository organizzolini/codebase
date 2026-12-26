import { spawn } from "node:child_process";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { captureOutput } from "@codebase/testing";

import { spyOnRun } from "../../../testing/run-spies";

import measureBatchExecutor from "./batch-executor";

import type { RunSpies } from "../../../testing/run-spies";
import type {
  MeasureBatchExecutorArguments,
  MeasureExecutorOptions,
} from "../../modules/measure-task/measure-task.types";
import type * as Testing from "@codebase/testing";
import type { CapturedOutput } from "@codebase/testing";
import type * as ChildProcessModule from "node:child_process";

vi.mock("node:child_process", async (importOriginal) => {
  const { mockChildProcess } =
    await vi.importActual<typeof Testing>("@codebase/testing");

  return mockChildProcess(await importOriginal<typeof ChildProcessModule>());
});

const OPTIONS: MeasureExecutorOptions = {
  config: "codometer.config.ts",
  outputJson: true,
};
/** Options as an older registration left them, still naming the command. */
const LEGACY_OPTIONS = { ...OPTIONS, command: "codometer" };
const ROOT = "/workspace";

describe(measureBatchExecutor, () => {
  let output: CapturedOutput;
  let spies: RunSpies;

  /** A batch of one `codometer-limit` task per project, each rooted at `packages/<name>`. */
  function buildArguments(
    names: string[],
    options: Record<string, MeasureExecutorOptions> = {},
    overrides: MeasureExecutorOptions = OPTIONS,
  ): MeasureBatchExecutorArguments {
    return [
      {
        tasks: Object.fromEntries(
          names.map((name) => [
            `${name}:codometer-limit`,
            { target: { project: name } },
          ]),
        ),
      },
      options,
      overrides,
      {
        projectGraph: {
          nodes: Object.fromEntries(
            names.map((name) => [name, { data: { root: `packages/${name}` } }]),
          ),
        },
        root: ROOT,
      },
    ];
  }

  beforeEach(() => {
    vi.clearAllMocks();
    output = captureOutput();
    spies = spyOnRun();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("judges every task by its own verdict and report, in this process", async () => {
    expect.hasAssertions();

    const results = await measureBatchExecutor(
      ...buildArguments(["a", "bad-b", "c"]),
    );

    expect(results).toStrictEqual({
      "a:codometer-limit": { success: true, terminalOutput: "" },
      "bad-b:codometer-limit": {
        success: false,
        terminalOutput: "limit breached",
      },
      "c:codometer-limit": { success: true, terminalOutput: "" },
    });
    expect(spies.measure).toHaveBeenCalledTimes(3);

    expect(spawn).not.toHaveBeenCalled();
  });

  it("measures each task from its own project directory", async () => {
    expect.hasAssertions();

    await measureBatchExecutor(...buildArguments(["a", "b"]));

    expect(
      spies.measure.mock.calls.map(([, directory]) => directory),
    ).toStrictEqual([
      path.join(ROOT, "packages/a"),
      path.join(ROOT, "packages/b"),
    ]);
  });

  it("prints a failed task's report under its id, and nothing for a passing one", async () => {
    expect.hasAssertions();

    await measureBatchExecutor(...buildArguments(["a", "bad-b"]));

    // Nx stores a batch task's output but never prints it.
    const printed = output.stdout();

    expect(printed).toContain("bad-b:codometer-limit");
    expect(printed).toContain("limit breached");
    expect(printed).not.toContain("a:codometer-limit");
  });

  it("hands each task the options it asks for", async () => {
    expect.hasAssertions();

    await measureBatchExecutor(
      ...buildArguments(["a", "b"], {
        "a:codometer-limit": { ...OPTIONS, check: "limits" },
      }),
    );

    expect(
      spies.measure.mock.calls.map(([options]) => options.check),
    ).toStrictEqual(["limits", undefined]);
  });

  it("closes its context once for the batch even when a project fails", async () => {
    expect.hasAssertions();

    const results = await measureBatchExecutor(
      ...buildArguments(["a", "bad-b", "crash-c", "refused-d"]),
    );

    expect(Object.values(results).map(({ success }) => success)).toStrictEqual([
      true,
      false,
      false,
      false,
    ]);
    expect(results["crash-c:codometer-limit"]?.terminalOutput).toBe(
      "something broke",
    );
    expect(results["refused-d:codometer-limit"]?.terminalOutput).toBe(
      "no such configuration",
    );
    expect(spies.opened()).toBe(1);
    expect(spies.closed()).toBe(1);
  });

  it("reports a run that rejects with something that is no error", async () => {
    expect.hasAssertions();

    spies.measure.mockRejectedValue("not an error");

    const results = await measureBatchExecutor(...buildArguments(["a"]));

    expect(results["a:codometer-limit"]?.terminalOutput).toBe("not an error");
    expect(spies.closed()).toBe(1);
  });

  it("fails a task whose project the graph does not know without losing its peers", async () => {
    expect.hasAssertions();

    const [taskGraph, options, overrides, context] = buildArguments(["a", "b"]);
    const results = await measureBatchExecutor(taskGraph, options, overrides, {
      ...context,
      projectGraph: { nodes: { b: { data: { root: "packages/b" } } } },
    });

    expect(results["a:codometer-limit"]?.success).toBe(false);
    expect(results["a:codometer-limit"]?.terminalOutput).toContain("a");
    expect(results["b:codometer-limit"]?.success).toBe(true);
  });

  it("runs nothing for a batch of no tasks", async () => {
    expect.hasAssertions();

    await expect(
      measureBatchExecutor(...buildArguments([])),
    ).resolves.toStrictEqual({});
    expect(spies.measure).not.toHaveBeenCalled();
    expect(spies.closed()).toBe(1);
  });

  it.each([
    [
      "the overrides",
      (): ReturnType<typeof buildArguments> =>
        buildArguments(["a"], {}, LEGACY_OPTIONS),
    ],
    [
      "a task's own options",
      (): ReturnType<typeof buildArguments> =>
        buildArguments(["a"], {
          "a:codometer-limit": LEGACY_OPTIONS,
        }),
    ],
  ])(
    "refuses the removed command option in %s, and closes its context",
    async (_name, build) => {
      expect.hasAssertions();

      await expect(measureBatchExecutor(...build())).rejects.toThrow(
        'The "command" option was removed in 0.1.0: @codometer/nx now runs codometer in-process.',
      );
      expect(spies.measure).not.toHaveBeenCalled();
      expect(spies.closed()).toBe(1);
    },
  );
});
