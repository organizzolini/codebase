import { beforeEach, describe, expect, it, vi } from "vitest";

import dependencyCruiserBatchExecutor from "./batch-executor";
import dependencyCruiserExecutor from "./executor";

import type { DependencyCruiserExecutorOptions } from "./dependency-cruiser.types";
import type {
  Command,
  ExecutionResult,
  NxBatchParameters,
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

const CONFIGURATION = "configuration/dependencies/dependency-cruiser.cjs";

/** Builds batch executor arguments for the named projects. */
function buildArguments(
  names: string[],
  context: NxExecutorContext = buildContext(names),
): NxBatchParameters<DependencyCruiserExecutorOptions> {
  return [
    {
      tasks: Object.fromEntries(
        names.map((name) => [
          `${name}:dependency-cruiser`,
          { target: { project: name } },
        ]),
      ),
    },
    Object.fromEntries(
      names.map((name) => [
        `${name}:dependency-cruiser`,
        { configuration: CONFIGURATION },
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

describe("dependency-cruiser executor and batch executor", () => {
  describe(dependencyCruiserExecutor, () => {
    beforeEach(() => {
      vi.clearAllMocks();
      executeAsync.mockReset();
      vi.spyOn(process.stdout, "write").mockReturnValue(true);
    });

    it("runs depcruise on one project and validates project context", async () => {
      expect.hasAssertions();

      executeAsync.mockResolvedValue({ status: 0, stderr: "", stdout: "ok" });

      await expect(
        dependencyCruiserExecutor(
          { configuration: CONFIGURATION },
          { ...buildContext(["a"]), projectName: "a" },
        ),
      ).resolves.toStrictEqual({ success: true });
      await expect(
        dependencyCruiserExecutor(
          { configuration: CONFIGURATION },
          buildContext(["a"]),
        ),
      ).rejects.toThrow("must be run against a project");
      await expect(
        dependencyCruiserExecutor(
          { configuration: CONFIGURATION },
          { ...buildContext([]), projectName: "missing" },
        ),
      ).rejects.toThrow("has no project named missing");
    });
  });

  describe(dependencyCruiserBatchExecutor, () => {
    beforeEach(() => {
      vi.clearAllMocks();
      executeAsync.mockReset();
      vi.spyOn(process.stdout, "write").mockReturnValue(true);
    });

    it("passes all tasks from one clean depcruise run and handles unknown projects", async () => {
      expect.hasAssertions();

      executeAsync.mockResolvedValue({ status: 0, stderr: "", stdout: "{}" });

      const results = await dependencyCruiserBatchExecutor(
        ...buildArguments(["a", "ghost"], buildContext(["a"])),
      );

      expect(executeAsync).toHaveBeenCalledTimes(1);
      expect(results).toStrictEqual({
        "a:dependency-cruiser": { success: true, terminalOutput: "" },
        "ghost:dependency-cruiser": {
          success: false,
          terminalOutput: "The project graph has no project named ghost.",
        },
      });
    });

    it("fails only the project with an error violation and reruns it for native output", async () => {
      expect.hasAssertions();

      executeAsync
        .mockResolvedValueOnce({
          status: 1,
          stderr: "",
          stdout: JSON.stringify({
            summary: {
              violations: [
                {
                  from: "projects/b/src/x.ts",
                  rule: { name: "no-circular", severity: "error" },
                },
              ],
            },
          }),
        })
        .mockResolvedValueOnce({
          status: 1,
          stderr: "",
          stdout: "error no-circular: projects/b/src/x.ts",
        });

      const results = await dependencyCruiserBatchExecutor(
        ...buildArguments(["a", "b"]),
      );

      expect(results).toStrictEqual({
        "a:dependency-cruiser": { success: true, terminalOutput: "" },
        "b:dependency-cruiser": {
          success: false,
          terminalOutput: "error no-circular: projects/b/src/x.ts",
        },
      });
    });

    it("keeps a task failed when its solo rerun exits zero, and fails all on unattributed errors", async () => {
      expect.hasAssertions();

      executeAsync
        .mockResolvedValueOnce({
          status: 1,
          stderr: "",
          stdout: JSON.stringify({
            summary: {
              violations: [
                {
                  from: "projects/a/src/x.ts",
                  rule: { name: "no-circular", severity: "error" },
                },
              ],
            },
          }),
        })
        .mockResolvedValueOnce({ status: 0, stderr: "", stdout: "clean" });

      const first = await dependencyCruiserBatchExecutor(
        ...buildArguments(["a"]),
      );

      expect(first["a:dependency-cruiser"]?.success).toBe(false);
      expect(first["a:dependency-cruiser"]?.terminalOutput).toContain(
        "did not reproduce",
      );

      executeAsync.mockResolvedValueOnce({
        status: 2,
        stderr: "crash",
        stdout: "bad",
      });

      const second = await dependencyCruiserBatchExecutor(
        ...buildArguments(["a", "b"]),
      );

      expect(second["a:dependency-cruiser"]?.success).toBe(false);
      expect(second["b:dependency-cruiser"]?.success).toBe(false);
    });

    it("fails every task when depcruise exits non-zero but reports no error violation", async () => {
      expect.hasAssertions();

      executeAsync.mockResolvedValueOnce({
        status: 1,
        stderr: "",
        stdout: JSON.stringify({ summary: { violations: [] } }),
      });

      const silent = await dependencyCruiserBatchExecutor(
        ...buildArguments(["a", "b"]),
      );

      expect(silent["a:dependency-cruiser"]?.success).toBe(false);
      expect(silent["b:dependency-cruiser"]?.success).toBe(false);
    });
  });
});
