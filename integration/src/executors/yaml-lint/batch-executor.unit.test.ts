import { beforeEach, describe, expect, it, vi } from "vitest";

import yamlLintBatchExecutor from "./batch-executor";
import yamlLintExecutor from "./executor";
import { buildYamlLintArguments, chargedRoots } from "./yaml-lint.utilities";

import type {
  YamlLintBatchExecutorArguments,
  YamlLintExecutorContext,
  YamlLintExecutorOptions,
} from "./yaml-lint.types";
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

const CONFIGURATION = "configuration/lint/yamllint.yaml";

/** Builds batch executor arguments for the named projects. */
function buildArguments(
  names: string[],
  extra: Partial<YamlLintExecutorOptions> = {},
  context: YamlLintExecutorContext = buildContext(names),
): YamlLintBatchExecutorArguments {
  return [
    {
      tasks: Object.fromEntries(
        names.map((name) => [
          `${name}:yaml-lint`,
          { target: { project: name } },
        ]),
      ),
    },
    Object.fromEntries(
      names.map((name) => [
        `${name}:yaml-lint`,
        { configuration: CONFIGURATION, ...extra },
      ]),
    ),
    { configuration: CONFIGURATION },
    context,
  ];
}

/** Builds a project graph context rooted at `projects/<name>`. */
function buildContext(names: string[]): YamlLintExecutorContext {
  return {
    projectGraph: {
      nodes: Object.fromEntries(
        names.map((name) => [name, { data: { root: `projects/${name}` } }]),
      ),
    },
    root: "/workspace",
  };
}

describe("yaml-lint executor and utilities", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    executeAsync.mockReset();
    vi.spyOn(process.stdout, "write").mockReturnValue(true);
  });

  it("builds uv yamllint arguments and charges only [error] findings", () => {
    expect(
      buildYamlLintArguments({
        configuration: CONFIGURATION,
        format: "parsable",
        project: "configuration/python",
        roots: ["projects/a"],
      }),
    ).toStrictEqual([
      "run",
      "--project",
      "configuration/python",
      "yamllint",
      "-c",
      CONFIGURATION,
      "-f",
      "parsable",
      "projects/a",
    ]);
    expect(
      chargedRoots(
        "projects/a/f.yaml:1:10: [warning] line too long\n./projects/b/g.yaml:2:1: [error] syntax error",
        ["projects/a", "projects/b"],
      ),
    ).toStrictEqual(new Set(["projects/b"]));
  });

  it("runs single tasks and validates project context", async () => {
    expect.hasAssertions();

    executeAsync.mockResolvedValue({ status: 0, stderr: "", stdout: "" });

    await expect(
      yamlLintExecutor(
        { configuration: CONFIGURATION },
        { ...buildContext(["a"]), projectName: "a" },
      ),
    ).resolves.toStrictEqual({ success: true });
    await expect(
      yamlLintExecutor({ configuration: CONFIGURATION }, buildContext(["a"])),
    ).rejects.toThrow("must be run against a project");
    await expect(
      yamlLintExecutor(
        { configuration: CONFIGURATION },
        { ...buildContext([]), projectName: "missing" },
      ),
    ).rejects.toThrow("has no project named missing");
  });

  it("batches checks, attributes error findings, and handles uncharged failures", async () => {
    expect.hasAssertions();

    executeAsync.mockResolvedValueOnce({ status: 0, stderr: "", stdout: "" });

    const clean = await yamlLintBatchExecutor(
      ...buildArguments(["a", "ghost"], {}, buildContext(["a"])),
    );

    expect(clean).toStrictEqual({
      "a:yaml-lint": { success: true, terminalOutput: "" },
      "ghost:yaml-lint": {
        success: false,
        terminalOutput: "The project graph has no project named ghost.",
      },
    });

    executeAsync
      .mockResolvedValueOnce({
        status: 1,
        stderr: "",
        stdout: "projects/b/bad.yaml:3:1: [error] trailing spaces",
      })
      .mockResolvedValueOnce({
        status: 1,
        stderr: "",
        stdout: "projects/b/bad.yaml\n  3:1 error trailing spaces",
      });

    const attributed = await yamlLintBatchExecutor(
      ...buildArguments(["a", "b"]),
    );

    expect(attributed).toStrictEqual({
      "a:yaml-lint": { success: true, terminalOutput: "" },
      "b:yaml-lint": {
        success: false,
        terminalOutput: "projects/b/bad.yaml\n  3:1 error trailing spaces",
      },
    });

    executeAsync
      .mockResolvedValueOnce({
        status: 1,
        stderr: "",
        stdout: "projects/a/bad.yaml:1:1: [error] syntax",
      })
      .mockResolvedValueOnce({ status: 0, stderr: "", stdout: "" });

    const nonRepro = await yamlLintBatchExecutor(...buildArguments(["a"]));

    expect(nonRepro["a:yaml-lint"]?.terminalOutput).toContain(
      "did not reproduce",
    );

    executeAsync.mockResolvedValueOnce({
      status: 2,
      stderr: "uv missing",
      stdout: "",
    });

    const crashed = await yamlLintBatchExecutor(...buildArguments(["a"]));

    expect(crashed["a:yaml-lint"]?.terminalOutput).toContain(
      "charged no error finding",
    );
  });
});
