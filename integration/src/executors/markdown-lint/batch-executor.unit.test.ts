import { beforeEach, describe, expect, it, vi } from "vitest";

import markdownLintBatchExecutor from "./batch-executor";
import markdownLintExecutor from "./executor";
import {
  buildMarkdownLintArguments,
  chargedRoots,
} from "./markdown-lint.utilities";

import type {
  MarkdownLintBatchExecutorArguments,
  MarkdownLintExecutorContext,
  MarkdownLintExecutorOptions,
} from "./markdown-lint.types";
import type { Command, ExecutionResult } from "@codebase/processes";

/** What a test has a process print. */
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

const CONFIGURATION = "configuration/lint/markdownlint-cli2.config.jsonc";

/** Builds batch executor arguments for the named projects. */
function buildArguments(
  names: string[],
  extra: Partial<MarkdownLintExecutorOptions> = {},
  context: MarkdownLintExecutorContext = buildContext(names),
): MarkdownLintBatchExecutorArguments {
  return [
    {
      tasks: Object.fromEntries(
        names.map((name) => [
          `${name}:markdown-lint`,
          { target: { project: name } },
        ]),
      ),
    },
    Object.fromEntries(
      names.map((name) => [
        `${name}:markdown-lint`,
        { configuration: CONFIGURATION, ...extra },
      ]),
    ),
    { configuration: CONFIGURATION },
    context,
  ];
}

/** Builds a project graph context rooted at `projects/<name>`. */
function buildContext(names: string[]): MarkdownLintExecutorContext {
  return {
    projectGraph: {
      nodes: Object.fromEntries(
        names.map((name) => [name, { data: { root: `projects/${name}` } }]),
      ),
    },
    root: "/workspace",
  };
}

describe("markdown-lint executor and utilities", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    executeAsync.mockReset();
    vi.spyOn(process.stdout, "write").mockReturnValue(true);
  });

  it("builds command arguments and charges findings to enclosing roots", () => {
    expect(
      buildMarkdownLintArguments({
        configuration: CONFIGURATION,
        fix: true,
        roots: ["projects/a"],
      }),
    ).toStrictEqual(["--fix", "--config", CONFIGURATION, "projects/a/**/*.md"]);
    expect(
      chargedRoots(
        "Summary: 1 issue\n./projects/b/README.md:12 MD013/line-length",
        ["projects/a", "projects/b"],
      ),
    ).toStrictEqual(new Set(["projects/b"]));
  });

  it("runs single tasks and validates project context", async () => {
    expect.hasAssertions();

    executeAsync.mockResolvedValue({ status: 0, stderr: "", stdout: "" });

    await expect(
      markdownLintExecutor(
        { configuration: CONFIGURATION, fix: true },
        { ...buildContext(["a"]), projectName: "a" },
      ),
    ).resolves.toStrictEqual({ success: true });
    await expect(
      markdownLintExecutor(
        { configuration: CONFIGURATION },
        buildContext(["a"]),
      ),
    ).rejects.toThrow("must be run against a project");
    await expect(
      markdownLintExecutor(
        { configuration: CONFIGURATION },
        { ...buildContext([]), projectName: "missing" },
      ),
    ).rejects.toThrow("has no project named missing");
  });

  it("batches checks, runs fixes alone, attributes failures, and handles uncharged crashes", async () => {
    expect.hasAssertions();

    executeAsync.mockResolvedValueOnce({ status: 0, stderr: "", stdout: "" });

    const clean = await markdownLintBatchExecutor(
      ...buildArguments(["a", "ghost"], {}, buildContext(["a"])),
    );

    expect(clean).toStrictEqual({
      "a:markdown-lint": { success: true, terminalOutput: "" },
      "ghost:markdown-lint": {
        success: false,
        terminalOutput: "The project graph has no project named ghost.",
      },
    });

    executeAsync.mockResolvedValueOnce({
      status: 0,
      stderr: "",
      stdout: "fixed",
    });

    const fixed = await markdownLintBatchExecutor(
      ...buildArguments(["a"], { fix: true }),
    );

    expect(fixed).toStrictEqual({
      "a:markdown-lint": { success: true, terminalOutput: "fixed" },
    });

    executeAsync
      .mockResolvedValueOnce({
        status: 1,
        stderr: "projects/b/README.md:4 MD022",
        stdout: "",
      })
      .mockResolvedValueOnce({
        status: 1,
        stderr: "projects/b/README.md:4 MD022/blanks-around-headings",
        stdout: "",
      });

    const reproduced = await markdownLintBatchExecutor(
      ...buildArguments(["a", "b"]),
    );

    expect(reproduced["b:markdown-lint"]?.terminalOutput).toContain("MD022");

    executeAsync
      .mockResolvedValueOnce({
        status: 1,
        stderr: "projects/b/README.md:4 MD022",
        stdout: "",
      })
      .mockResolvedValueOnce({
        status: 0,
        stderr: "",
        stdout: "re-ran clean",
      });

    const attributed = await markdownLintBatchExecutor(
      ...buildArguments(["a", "b"]),
    );

    expect(attributed["a:markdown-lint"]?.success).toBe(true);
    expect(attributed["b:markdown-lint"]?.success).toBe(false);
    expect(attributed["b:markdown-lint"]?.terminalOutput).toContain(
      "did not reproduce",
    );

    executeAsync.mockResolvedValueOnce({
      status: 2,
      stderr: "bad config",
      stdout: "",
    });

    const crashed = await markdownLintBatchExecutor(...buildArguments(["a"]));

    expect(crashed["a:markdown-lint"]?.success).toBe(false);
    expect(crashed["a:markdown-lint"]?.terminalOutput).toContain(
      "charged no finding",
    );
  });
});
