import { beforeEach, describe, expect, it, vi } from "vitest";

import knipBatchExecutor from "./batch-executor";

import type { KnipExecutorOptions } from "./knip.types";
import type {
  Command,
  ExecutionResult,
  NxBatchParameters,
  NxExecutorContext,
} from "@codebase/processes";
import type { MockInstance } from "vitest";

/** What a test has a process print. */
type Printed = Pick<
  ExecutionResult,
  "failure" | "status" | "stderr" | "stdout"
>;

const executeAsync = vi.fn<(command: Command) => Promise<Printed>>();

vi.mock("@codebase/processes", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ExecutionService: class {
    public executeAsync = executeAsync;

    public stderrOf = ({
      failure,
      stderr,
    }: {
      failure?: { message: string };
      stderr: string;
    }): string => `${stderr}${failure?.message ?? ""}`;
  },
}));

/** The configuration every task of a test names. */
const CONFIGURATION = "configuration/typescript/knip.config.ts";

/** The arguments of a batch of one `knip` task per project. */
function buildArguments(
  names: string[],
  options: Partial<KnipExecutorOptions> = {},
  context: NxExecutorContext = buildContext(names),
): NxBatchParameters<KnipExecutorOptions> {
  return [
    {
      tasks: Object.fromEntries(
        names.map((name) => [`${name}:knip`, { target: { project: name } }]),
      ),
    },
    Object.fromEntries(
      names.map((name) => [
        `${name}:knip`,
        { configuration: CONFIGURATION, ...options },
      ]),
    ),
    { configuration: CONFIGURATION },
    context,
  ];
}

/** A context over the named projects, each rooted at `projects/<name>`. */
function buildContext(names: string[]): NxExecutorContext {
  return {
    projectGraph: {
      nodes: Object.fromEntries(
        names.map((name) => [name, { data: { root: `projects/${name}` } }]),
      ),
    },
    root: "/workspace",
  };
}

/** A knip JSON report with one issue in each of the given files. */
function reportOf(files: string[]): Printed {
  return {
    status: files.length > 0 ? 1 : 0,
    stderr: "",
    stdout: JSON.stringify({ issues: files.map((file) => ({ file })) }),
  };
}

describe(knipBatchExecutor, () => {
  let write: MockInstance<typeof process.stdout.write>;

  beforeEach(() => {
    vi.clearAllMocks();
    executeAsync.mockReset();
    write = vi.spyOn(process.stdout, "write").mockReturnValue(true);
  });

  it("judges every task from one knip run over all of their workspaces", async () => {
    expect.hasAssertions();

    executeAsync.mockResolvedValue(reportOf([]));

    const results = await knipBatchExecutor(...buildArguments(["a", "b"]));

    expect(executeAsync).toHaveBeenCalledTimes(1);
    expect(executeAsync).toHaveBeenCalledWith(
      [
        "/workspace/node_modules/.bin/knip",
        "--config",
        CONFIGURATION,
        "--directory",
        "/workspace",
        "--reporter",
        "json",
        "--workspace",
        "projects/a",
        "--workspace",
        "projects/b",
      ],
      { cwd: "/workspace" },
    );
    expect(results).toStrictEqual({
      "a:knip": { success: true, terminalOutput: "" },
      "b:knip": { success: true, terminalOutput: "" },
    });
  });

  it("fails only the task whose workspace holds an issue, with knip's own report", async () => {
    expect.hasAssertions();

    executeAsync
      .mockResolvedValueOnce(reportOf(["projects/a/src/unused.ts"]))
      .mockResolvedValueOnce({
        status: 1,
        stderr: "",
        stdout: "Unused files (1)\nprojects/a/src/unused.ts",
      });

    const results = await knipBatchExecutor(...buildArguments(["a", "b", "c"]));

    // The failing workspace is run again by itself, so what it prints is
    // exactly what a single knip would have printed.
    expect(executeAsync).toHaveBeenCalledTimes(2);
    expect(executeAsync.mock.lastCall?.[0].slice(1)).toStrictEqual([
      "--config",
      CONFIGURATION,
      "--directory",
      "/workspace",
      "--workspace",
      "projects/a",
    ]);
    expect(results["a:knip"]).toStrictEqual({
      success: false,
      terminalOutput: "Unused files (1)\nprojects/a/src/unused.ts",
    });
    expect(results["b:knip"]?.success).toBe(true);
    expect(results["c:knip"]?.success).toBe(true);
  });

  it("fails every task when what knip printed is not a report", async () => {
    expect.hasAssertions();

    executeAsync.mockResolvedValue({
      status: 0,
      stderr: "",
      stdout: "not json",
    });

    const results = await knipBatchExecutor(...buildArguments(["a", "b"]));

    expect(
      Object.values(results).map((result) => result.success),
    ).toStrictEqual([false, false]);
    expect(results["a:knip"]?.terminalOutput).toContain("not json");
  });

  it("says so when a failed task's own run does not reproduce the failure", async () => {
    expect.hasAssertions();

    executeAsync
      .mockResolvedValueOnce(reportOf(["projects/a/src/unused.ts"]))
      .mockResolvedValueOnce({ status: 0, stderr: "", stdout: "" });

    const results = await knipBatchExecutor(...buildArguments(["a"]));

    expect(results["a:knip"]?.success).toBe(false);
    expect(results["a:knip"]?.terminalOutput).toContain("did not reproduce");
  });

  it("falls back to the shared overrides for a task with no options of its own", async () => {
    expect.hasAssertions();

    executeAsync.mockResolvedValue(reportOf([]));

    const [taskGraph, , overrides, context] = buildArguments(["a"]);
    const results = await knipBatchExecutor(taskGraph, {}, overrides, context);

    expect(results["a:knip"]?.success).toBe(true);
    expect(executeAsync.mock.lastCall?.[0].slice(1)).toContain(CONFIGURATION);
  });

  it("fails every task when knip failed but charged none of them", async () => {
    expect.hasAssertions();

    // Never a pass on a run nobody can account for: the one issue sits in a
    // workspace outside the batch, so nothing says what failed the run.
    executeAsync.mockResolvedValue({
      ...reportOf(["infrastructure/project.json"]),
      stderr: "something broke",
    });

    const results = await knipBatchExecutor(...buildArguments(["a", "b"]));

    expect(
      Object.values(results).map((result) => result.success),
    ).toStrictEqual([false, false]);
  });

  it("runs a task that is asked to fix by itself, never in the batch", async () => {
    expect.hasAssertions();

    executeAsync.mockResolvedValue({ status: 0, stderr: "", stdout: "" });

    const results = await knipBatchExecutor(
      ...buildArguments(["a", "b"], { fix: true }),
    );

    // A fix rewrites files, so each workspace is fixed on its own.
    expect(executeAsync).toHaveBeenCalledTimes(2);
    expect(
      executeAsync.mock.calls.map(([command]) => command.includes("--fix")),
    ).toStrictEqual([true, true]);
    expect(
      executeAsync.mock.calls.map(([command]) => command.includes("json")),
    ).toStrictEqual([false, false]);
    expect(results["a:knip"]?.success).toBe(true);
  });

  it("makes one run for each configuration file", async () => {
    expect.hasAssertions();

    executeAsync.mockResolvedValue(reportOf([]));

    const [taskGraph, options, overrides, context] = buildArguments(["a", "b"]);

    await knipBatchExecutor(
      taskGraph,
      { ...options, "b:knip": { configuration: "other.config.ts" } },
      overrides,
      context,
    );

    expect(executeAsync).toHaveBeenCalledTimes(2);
  });

  it("fails a task whose project the graph does not know without losing its peers", async () => {
    expect.hasAssertions();

    executeAsync.mockResolvedValue(reportOf([]));

    const results = await knipBatchExecutor(
      ...buildArguments(["a", "b"], {}, buildContext(["b"])),
    );

    expect(results["a:knip"]?.success).toBe(false);
    expect(results["a:knip"]?.terminalOutput).toContain("a");
    expect(results["b:knip"]?.success).toBe(true);
  });

  it("prints a failed task's report under its id, and nothing for a passing one", async () => {
    expect.hasAssertions();

    executeAsync
      .mockResolvedValueOnce(reportOf(["projects/a/src/unused.ts"]))
      .mockResolvedValueOnce({
        status: 1,
        stderr: "",
        stdout: "Unused files (1)",
      });

    await knipBatchExecutor(...buildArguments(["a", "b"]));

    // Nx stores a batch task's output but never prints it, so without this a
    // failed task would be red and silent.
    const printed = write.mock.calls.map(([chunk]) => String(chunk)).join("");

    expect(printed).toContain("a:knip");
    expect(printed).toContain("Unused files (1)");
    expect(printed).not.toContain("b:knip");
  });

  it("makes no knip run for a batch of no tasks", async () => {
    expect.hasAssertions();

    await expect(
      knipBatchExecutor(...buildArguments([])),
    ).resolves.toStrictEqual({});
    expect(executeAsync).not.toHaveBeenCalled();
  });
});
