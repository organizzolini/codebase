import { beforeEach, describe, expect, it, vi } from "vitest";

import oxfmtBatchExecutor from "./batch-executor";
import oxfmtExecutor from "./executor";
import { buildOxfmtArguments, chargedRoots } from "./oxfmt.utilities";

import type {
  OxfmtBatchExecutorArguments,
  OxfmtExecutorContext,
  OxfmtExecutorOptions,
} from "./oxfmt.types";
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

const CONFIGURATION = "configuration/lint/oxfmt.config.ts";

/** Builds batch executor arguments for the named projects. */
function buildArguments(
  names: string[],
  extra: Partial<OxfmtExecutorOptions> = {},
  context: OxfmtExecutorContext = buildContext(names),
): OxfmtBatchExecutorArguments {
  return [
    {
      tasks: Object.fromEntries(
        names.map((name) => [`${name}:oxfmt`, { target: { project: name } }]),
      ),
    },
    Object.fromEntries(
      names.map((name) => [
        `${name}:oxfmt`,
        { configuration: CONFIGURATION, ...extra },
      ]),
    ),
    { configuration: CONFIGURATION },
    context,
  ];
}

/** Builds a project graph context rooted at `projects/<name>`. */
function buildContext(names: string[]): OxfmtExecutorContext {
  return {
    projectGraph: {
      nodes: Object.fromEntries(
        names.map((name) => [name, { data: { root: `projects/${name}` } }]),
      ),
    },
    root: "/workspace",
  };
}

describe("oxfmt executor and utilities", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    executeAsync.mockReset();
    vi.spyOn(process.stdout, "write").mockReturnValue(true);
  });

  it("builds arguments and charges changed paths to project roots", () => {
    expect(
      buildOxfmtArguments({
        configuration: CONFIGURATION,
        ignorePath: "configuration/lint/.oxfmtignore",
        mode: "list-different",
        roots: ["projects/a"],
      }),
    ).toStrictEqual([
      "-c",
      CONFIGURATION,
      "--ignore-path",
      "configuration/lint/.oxfmtignore",
      "--list-different",
      "projects/a",
    ]);
    expect(
      chargedRoots("./projects/b/src/x.ts\n", ["projects/a", "projects/b"]),
    ).toStrictEqual(new Set(["projects/b"]));
  });

  it("runs single tasks and validates project context", async () => {
    expect.hasAssertions();

    executeAsync.mockResolvedValue({ status: 0, stderr: "", stdout: "" });

    await expect(
      oxfmtExecutor(
        { configuration: CONFIGURATION, write: true },
        { ...buildContext(["a"]), projectName: "a" },
      ),
    ).resolves.toStrictEqual({ success: true });
    await expect(
      oxfmtExecutor(
        { configuration: CONFIGURATION },
        { ...buildContext(["a"]), projectName: "a" },
      ),
    ).resolves.toStrictEqual({ success: true });
    await expect(
      oxfmtExecutor({ configuration: CONFIGURATION }, buildContext(["a"])),
    ).rejects.toThrow("must be run against a project");
    await expect(
      oxfmtExecutor(
        { configuration: CONFIGURATION },
        { ...buildContext([]), projectName: "missing" },
      ),
    ).rejects.toThrow("has no project named missing");
  });

  it("batches checks, runs writes alone, attributes failures, and handles uncharged crashes", async () => {
    expect.hasAssertions();

    executeAsync.mockResolvedValueOnce({ status: 0, stderr: "", stdout: "" });

    const clean = await oxfmtBatchExecutor(
      ...buildArguments(["a", "ghost"], {}, buildContext(["a"])),
    );

    expect(clean).toStrictEqual({
      "a:oxfmt": { success: true, terminalOutput: "" },
      "ghost:oxfmt": {
        success: false,
        terminalOutput: "The project graph has no project named ghost.",
      },
    });

    executeAsync.mockResolvedValueOnce({
      status: 0,
      stderr: "",
      stdout: "wrote",
    });

    const written = await oxfmtBatchExecutor(
      ...buildArguments(["a"], { write: true }),
    );

    expect(written).toStrictEqual({
      "a:oxfmt": { success: true, terminalOutput: "" },
    });

    executeAsync
      .mockResolvedValueOnce({
        status: 1,
        stderr: "",
        stdout: "projects/b/src/x.ts\n",
      })
      .mockResolvedValueOnce({
        status: 1,
        stderr: "",
        stdout: "projects/b/src/x.ts differs",
      });

    const reproduced = await oxfmtBatchExecutor(...buildArguments(["a", "b"]));

    expect(reproduced).toStrictEqual({
      "a:oxfmt": { success: true, terminalOutput: "" },
      "b:oxfmt": {
        success: false,
        terminalOutput: "projects/b/src/x.ts differs",
      },
    });

    executeAsync
      .mockResolvedValueOnce({
        status: 1,
        stderr: "",
        stdout: "projects/a/src/x.ts\n",
      })
      .mockResolvedValueOnce({ status: 0, stderr: "", stdout: "" });

    const nonRepro = await oxfmtBatchExecutor(...buildArguments(["a"]));

    expect(nonRepro["a:oxfmt"]?.terminalOutput).toContain("did not reproduce");

    executeAsync.mockResolvedValueOnce({
      status: 2,
      stderr: "crash",
      stdout: "",
    });

    const crashed = await oxfmtBatchExecutor(...buildArguments(["a"]));

    expect(crashed["a:oxfmt"]?.terminalOutput).toContain(
      "without naming a batched file",
    );
  });

  it("writes every project in one run, and reruns each alone only when that run fails", async () => {
    expect.hasAssertions();

    executeAsync.mockResolvedValueOnce({
      status: 0,
      stderr: "",
      stdout: "done",
    });

    const together = await oxfmtBatchExecutor(
      ...buildArguments(["a", "b"], { write: true }),
    );

    expect(executeAsync).toHaveBeenCalledTimes(1);
    expect(together["a:oxfmt"]).toStrictEqual({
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

    const apart = await oxfmtBatchExecutor(
      ...buildArguments(["a", "b"], { write: true }),
    );

    expect(executeAsync).toHaveBeenCalledTimes(3);
    expect(apart["a:oxfmt"]).toStrictEqual({
      success: true,
      terminalOutput: "a done",
    });
    expect(apart["b:oxfmt"]).toStrictEqual({
      success: false,
      terminalOutput: "b broke",
    });
  });
});
