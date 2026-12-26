import { beforeEach, describe, expect, it, vi } from "vitest";

import knipExecutor from "./executor";

import type {
  Command,
  ExecutionResult,
  NxExecutorContext,
} from "@codebase/processes";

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

const CONTEXT: NxExecutorContext = {
  projectGraph: { nodes: { a: { data: { root: "projects/a" } } } },
  projectName: "a",
  root: "/workspace",
};

describe(knipExecutor, () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(process.stdout, "write").mockReturnValue(true);
  });

  it("runs knip over the target's own workspace and passes when it exits zero", async () => {
    expect.hasAssertions();

    executeAsync.mockResolvedValue({ status: 0, stderr: "", stdout: "" });

    await expect(
      knipExecutor(
        { configuration: "configuration/typescript/knip.config.ts" },
        CONTEXT,
      ),
    ).resolves.toStrictEqual({ success: true });
    expect(executeAsync).toHaveBeenCalledWith(
      [
        "/workspace/node_modules/.bin/knip",
        "--config",
        "configuration/typescript/knip.config.ts",
        "--directory",
        "/workspace",
        "--workspace",
        "projects/a",
      ],
      { cwd: "/workspace" },
    );
  });

  it("fails, and prints what knip printed, when it exits non-zero", async () => {
    expect.hasAssertions();

    executeAsync.mockResolvedValue({
      status: 1,
      stderr: "",
      stdout: "Unused files (1)",
    });

    await expect(
      knipExecutor(
        { configuration: "configuration/typescript/knip.config.ts" },
        CONTEXT,
      ),
    ).resolves.toStrictEqual({ success: false });
    expect(process.stdout.write).toHaveBeenCalledWith(
      expect.stringContaining("Unused files (1)"),
    );
  });

  it("asks knip to fix when the target is a write configuration", async () => {
    expect.hasAssertions();

    executeAsync.mockResolvedValue({ status: 0, stderr: "", stdout: "" });

    await knipExecutor(
      { configuration: "configuration/typescript/knip.config.ts", fix: true },
      CONTEXT,
    );

    expect(executeAsync.mock.lastCall?.[0].slice(1)).toContain("--fix");
  });

  it("fails, and prints why knip never ran, when it is not installed", async () => {
    expect.hasAssertions();

    executeAsync.mockResolvedValue({
      failure: { code: "ENOENT", message: "spawn knip ENOENT" },
      status: 1,
      stderr: "",
      stdout: "",
    });

    await expect(
      knipExecutor(
        { configuration: "configuration/typescript/knip.config.ts" },
        CONTEXT,
      ),
    ).resolves.toStrictEqual({
      success: false,
    });
    expect(process.stdout.write).toHaveBeenCalledWith("spawn knip ENOENT");
  });

  it("refuses a project the graph does not know", async () => {
    expect.hasAssertions();

    await expect(
      knipExecutor(
        { configuration: "configuration/typescript/knip.config.ts" },
        { ...CONTEXT, projectName: "missing" },
      ),
    ).rejects.toThrow("no project named missing");
  });

  it("refuses a run against no project", async () => {
    expect.hasAssertions();

    await expect(
      knipExecutor(
        { configuration: "configuration/typescript/knip.config.ts" },
        { ...CONTEXT, projectName: undefined },
      ),
    ).rejects.toThrow("must be run against a project");
  });
});
