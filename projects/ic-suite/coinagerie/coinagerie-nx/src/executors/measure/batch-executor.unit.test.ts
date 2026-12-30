import { beforeEach, describe, expect, it, vi } from "vitest";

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

vi.mock("node:child_process", async (importOriginal) => {
  const { mockChildProcess } =
    await vi.importActual<typeof Testing>("@codebase/testing");

  return mockChildProcess(await importOriginal());
});

const ROOT = "/workspace";
const OPTIONS: MeasureExecutorOptions = {
  projectConfigurationPath: "coinagerie.config.ts",
};

/** A batch of one `coinagerie-measure` task per project, each rooted at `packages/<name>`. */
function buildArguments(
  names: string[],
  options: Record<string, MeasureExecutorOptions> = {},
): MeasureBatchExecutorArguments {
  return [
    {
      tasks: Object.fromEntries(
        names.map((name) => [
          `${name}:coinagerie-measure`,
          { target: { project: name } },
        ]),
      ),
    },
    options,
    OPTIONS,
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

describe(measureBatchExecutor, () => {
  let output: CapturedOutput;
  let spies: RunSpies;

  beforeEach(() => {
    vi.clearAllMocks();
    output = captureOutput();
    spies = spyOnRun();
  });

  it("judges every task in one run, each by its own verdict", async () => {
    expect.hasAssertions();

    const results = await measureBatchExecutor(
      ...buildArguments(["a", "bad-b", "c"]),
    );

    expect(results).toStrictEqual({
      "a:coinagerie-measure": { success: true, terminalOutput: "" },
      "bad-b:coinagerie-measure": {
        success: false,
        terminalOutput: "missing: argv",
      },
      "c:coinagerie-measure": { success: true, terminalOutput: "" },
    });
    expect(spies.measureDirectories).toHaveBeenCalledExactlyOnceWith({
      directories: ["packages/a", "packages/bad-b", "packages/c"],
      mode: "check",
      projectConfigurationPath: "coinagerie.config.ts",
      workspaceRoot: ROOT,
    });
  });

  it("starts no process, and closes its context once even when a project fails", async () => {
    expect.hasAssertions();

    const childProcess = await import("node:child_process");

    await measureBatchExecutor(...buildArguments(["a", "bad-b"]));

    expect(childProcess.spawn).not.toHaveBeenCalled();
    expect(spies.opened()).toBe(1);
    expect(spies.closed()).toBe(1);
  });

  it("prints a failed task's report under its id, and nothing for a passing one", async () => {
    expect.hasAssertions();

    await measureBatchExecutor(...buildArguments(["a", "bad-b"]));

    // Nx stores a batch task's output but never prints it.
    const printed = output.stdout();

    expect(printed).toContain("bad-b:coinagerie-measure");
    expect(printed).toContain("missing: argv");
    expect(printed).not.toContain("a:coinagerie-measure");
  });

  it("writes the tasks that ask to write in a run of their own, in the same context", async () => {
    expect.hasAssertions();

    const results = await measureBatchExecutor(
      ...buildArguments(["a", "b"], {
        "a:coinagerie-measure": { ...OPTIONS, write: true },
      }),
    );

    expect(results["a:coinagerie-measure"]?.terminalOutput).toBe("wrote");
    expect(results["b:coinagerie-measure"]?.terminalOutput).toBe("");
    expect(spies.measureDirectories).toHaveBeenCalledTimes(2);
    expect(spies.opened()).toBe(1);
    expect(spies.closed()).toBe(1);
  });

  it("fails a task the run gave no verdict for, without losing its peers", async () => {
    expect.hasAssertions();

    const results = await measureBatchExecutor(
      ...buildArguments(["a", "silent-b"]),
    );

    expect(results["a:coinagerie-measure"]?.success).toBe(true);
    expect(results["silent-b:coinagerie-measure"]?.success).toBe(false);
    expect(results["silent-b:coinagerie-measure"]?.terminalOutput).toContain(
      "No verdict",
    );
  });

  it("fails every task of a group whose run threw, and still closes its context", async () => {
    expect.hasAssertions();

    const results = await measureBatchExecutor(
      ...buildArguments(["a", "crash-b"]),
    );

    expect(
      Object.values(results).map((result) => result.success),
    ).toStrictEqual([false, false]);
    expect(results["a:coinagerie-measure"]?.terminalOutput).toContain(
      "something broke",
    );
    expect(spies.closed()).toBe(1);
  });

  it("fails every task of a group whose run rejected with no error, naming what it rejected with", async () => {
    expect.hasAssertions();

    spies.measureDirectories.mockRejectedValueOnce("plain failure");

    const results = await measureBatchExecutor(...buildArguments(["a"]));

    expect(results["a:coinagerie-measure"]).toStrictEqual({
      success: false,
      terminalOutput: "plain failure",
    });
  });

  it("fails a task whose project the graph does not know without losing its peers", async () => {
    expect.hasAssertions();

    const [taskGraph, options, overrides, context] = buildArguments(["a", "b"]);
    const results = await measureBatchExecutor(taskGraph, options, overrides, {
      ...context,
      projectGraph: { nodes: { b: { data: { root: "packages/b" } } } },
    });

    expect(results["a:coinagerie-measure"]?.success).toBe(false);
    expect(results["a:coinagerie-measure"]?.terminalOutput).toContain("a");
    expect(results["b:coinagerie-measure"]?.success).toBe(true);
  });

  it("refuses the removed command option, and closes its context", async () => {
    expect.hasAssertions();

    const legacy = { ...OPTIONS, command: "coinagerie" };

    await expect(
      measureBatchExecutor(
        ...buildArguments(["a"], { "a:coinagerie-measure": legacy }),
      ),
    ).rejects.toThrow(
      'The "command" option was removed in 0.1.0: @coinagerie/nx now runs coinagerie in-process.',
    );
    expect(spies.measureDirectories).not.toHaveBeenCalled();
    expect(spies.closed()).toBe(1);
  });

  it("runs nothing for a batch of no tasks", async () => {
    expect.hasAssertions();

    await expect(
      measureBatchExecutor(...buildArguments([])),
    ).resolves.toStrictEqual({});
    expect(spies.measureDirectories).not.toHaveBeenCalled();
    expect(spies.closed()).toBe(1);
  });
});
