import { beforeEach, describe, expect, it, vi } from "vitest";

import oxlintBatchExecutor from "./batch-executor";
import oxlintExecutor from "./executor";
import { attributeDiagnostics, buildOxlintArguments } from "./oxlint.utilities";

import type {
  OxlintBatchExecutorArguments,
  OxlintExecutorContext,
  OxlintExecutorOptions,
} from "./oxlint.types";
import type { Command, ExecutionResult } from "@codebase/processes";

/** Process output fields mocked in unit tests. */
type Printed = Pick<
  ExecutionResult,
  "failure" | "status" | "stderr" | "stdout"
>;

const executeAsync = vi.fn<(command: Command) => Promise<Printed>>();

vi.mock("@codebase/processes", () => ({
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
  context: OxlintExecutorContext = buildContext(names),
): OxlintBatchExecutorArguments {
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
function buildContext(names: string[]): OxlintExecutorContext {
  return {
    projectGraph: {
      nodes: Object.fromEntries(
        names.map((name) => [name, { data: { root: `projects/${name}` } }]),
      ),
    },
    root: "/workspace",
  };
}

describe("oxlint executor and utilities", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    executeAsync.mockReset();
    vi.spyOn(process.stdout, "write").mockReturnValue(true);
  });

  it("builds arguments and attributes error diagnostics to deepest roots", () => {
    expect(
      buildOxlintArguments({
        configuration: CONFIGURATION,
        fix: true,
        format: "json",
        ignorePath: "configuration/lint/.oxlintignore",
        roots: ["projects/a"],
        workspaceRoot: "/workspace",
      }),
    ).toStrictEqual([
      "--config",
      CONFIGURATION,
      "--ignore-path",
      "/workspace/configuration/lint/.oxlintignore",
      "--fix",
      "-f",
      "json",
      "projects/a/src",
    ]);

    const report = JSON.stringify({
      diagnostics: [
        { filename: "projects/a/nested/src/x.ts", severity: "error" },
        { filename: "./projects/b/src/y.ts", severity: "warning" },
        { filename: "outside/z.ts", severity: "error" },
      ],
    });

    expect(
      attributeDiagnostics(report, [
        "projects/a",
        "projects/b",
        "projects/a/nested",
      ]),
    ).toStrictEqual({
      byRoot: new Map([["projects/a/nested", 1]]),
      unattributed: 1,
    });
    expect(attributeDiagnostics("bad", ["projects/a"])).toBeUndefined();
    expect(attributeDiagnostics("[]", ["projects/a"])).toBeUndefined();
    expect(attributeDiagnostics("{}", ["projects/a"])).toBeUndefined();
    expect(
      attributeDiagnostics(JSON.stringify({ diagnostics: [null] }), [
        "projects/a",
      ]),
    ).toBeUndefined();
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
