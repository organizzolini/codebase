import { beforeEach, describe, expect, it, vi } from "vitest";

import oxlintBatchExecutor from "./batch-executor";
import oxlintExecutor from "./executor";

import type { OxlintExecutorOptions } from "./oxlint.types";
import type {
  Command,
  ExecutionResult,
  NxBatchParameters,
  NxExecutorContext,
} from "@codebase/processes";

/** Process output fields mocked in unit tests. */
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

const CONFIGURATION = "configuration/lint/oxlint.config.ts";

/** Builds batch executor arguments for the named projects. */
function buildArguments(
  names: string[],
  extra: Partial<OxlintExecutorOptions> = {},
  context: NxExecutorContext = buildContext(names),
): NxBatchParameters<OxlintExecutorOptions> {
  return [
    {
      tasks: Object.fromEntries(
        names.map((name) => [`${name}:oxlint`, { target: { project: name } }]),
      ),
    },
    Object.fromEntries(
      names.map((name) => [
        `${name}:oxlint`,
        { configuration: CONFIGURATION, ...extra },
      ]),
    ),
    { configuration: CONFIGURATION },
    context,
  ];
}

/** Builds a project graph context rooted at `projects/<name>`. */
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

describe("oxlint executor", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    executeAsync.mockReset();
    vi.spyOn(process.stdout, "write").mockReturnValue(true);
  });

  it("runs single tasks and validates project context", async () => {
    expect.hasAssertions();

    executeAsync.mockResolvedValue({ status: 0, stderr: "", stdout: "" });

    await expect(
      oxlintExecutor(
        { configuration: CONFIGURATION, fix: true },
        { ...buildContext(["a"]), projectName: "a" },
      ),
    ).resolves.toStrictEqual({ success: true });
    await expect(
      oxlintExecutor({ configuration: CONFIGURATION }, buildContext(["a"])),
    ).rejects.toThrow("must be run against a project");
    await expect(
      oxlintExecutor(
        { configuration: CONFIGURATION },
        { ...buildContext([]), projectName: "missing" },
      ),
    ).rejects.toThrow("has no project named missing");
  });

  it("batches checks, runs fixes alone, attributes failures, and fails all on unattributed errors", async () => {
    expect.hasAssertions();

    executeAsync.mockResolvedValueOnce({ status: 0, stderr: "", stdout: "{}" });

    const clean = await oxlintBatchExecutor(
      ...buildArguments(["a", "ghost"], {}, buildContext(["a"])),
    );

    expect(clean).toStrictEqual({
      "a:oxlint": { success: true, terminalOutput: "" },
      "ghost:oxlint": {
        success: false,
        terminalOutput: "The project graph has no project named ghost.",
      },
    });

    executeAsync.mockResolvedValueOnce({
      status: 0,
      stderr: "",
      stdout: "fixed",
    });

    const fixed = await oxlintBatchExecutor(
      ...buildArguments(["a"], { fix: true }),
    );

    expect(fixed).toStrictEqual({
      "a:oxlint": { success: true, terminalOutput: "" },
    });

    executeAsync
      .mockResolvedValueOnce({
        status: 1,
        stderr: "",
        stdout: JSON.stringify({
          diagnostics: [{ filename: "projects/b/src/x.ts", severity: "error" }],
        }),
      })
      .mockResolvedValueOnce({
        status: 1,
        stderr: "",
        stdout: "projects/b/src/x.ts:1:1 error",
      });

    const reproduced = await oxlintBatchExecutor(...buildArguments(["a", "b"]));

    expect(reproduced).toStrictEqual({
      "a:oxlint": { success: true, terminalOutput: "" },
      "b:oxlint": {
        success: false,
        terminalOutput: "projects/b/src/x.ts:1:1 error",
      },
    });

    executeAsync
      .mockResolvedValueOnce({
        status: 1,
        stderr: "",
        stdout: JSON.stringify({
          diagnostics: [{ filename: "projects/a/src/x.ts", severity: "error" }],
        }),
      })
      .mockResolvedValueOnce({ status: 0, stderr: "", stdout: "" });

    const nonRepro = await oxlintBatchExecutor(...buildArguments(["a"]));

    expect(nonRepro["a:oxlint"]?.terminalOutput).toContain("did not reproduce");

    executeAsync.mockResolvedValueOnce({
      status: 2,
      stderr: "crash",
      stdout: "bad",
    });

    const crashed = await oxlintBatchExecutor(...buildArguments(["a", "b"]));

    expect(crashed["a:oxlint"]?.success).toBe(false);
    expect(crashed["b:oxlint"]?.success).toBe(false);
  });

  it("fails every task when oxlint exits non-zero but reports no error diagnostic", async () => {
    expect.hasAssertions();

    executeAsync.mockResolvedValueOnce({
      status: 1,
      stderr: "",
      stdout: JSON.stringify({ diagnostics: [] }),
    });

    const silent = await oxlintBatchExecutor(...buildArguments(["a", "b"]));

    expect(silent["a:oxlint"]?.success).toBe(false);
    expect(silent["b:oxlint"]?.success).toBe(false);
  });

  it("fixes every project in one run, and reruns each alone only when that run fails", async () => {
    expect.hasAssertions();

    executeAsync.mockResolvedValueOnce({
      status: 0,
      stderr: "",
      stdout: "done",
    });

    const together = await oxlintBatchExecutor(
      ...buildArguments(["a", "b"], { fix: true }),
    );

    expect(executeAsync).toHaveBeenCalledTimes(1);
    expect(together["a:oxlint"]).toStrictEqual({
      success: true,
      terminalOutput: "",
    });

    executeAsync.mockReset();
    executeAsync.mockImplementation(async (command) => {
      const text = JSON.stringify(command);
      const failing = text.includes("projects/b");

      return await Promise.resolve({
        status: failing ? 1 : 0,
        stderr: "",
        stdout: failing ? "b broke" : "a done",
      });
    });

    const apart = await oxlintBatchExecutor(
      ...buildArguments(["a", "b"], { fix: true }),
    );

    expect(executeAsync).toHaveBeenCalledTimes(3);
    expect(apart["a:oxlint"]).toStrictEqual({
      success: true,
      terminalOutput: "a done",
    });
    expect(apart["b:oxlint"]).toStrictEqual({
      success: false,
      terminalOutput: "b broke",
    });
  });
});
