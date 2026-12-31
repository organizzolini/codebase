import { beforeEach, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { ExecutionService } from "../../../execution/execution.service";

import { NxExecutorService } from "./nx-executor.service";

import type { ExecutionResult } from "../../../execution/execution.types";
import type {
  NxBatchParameters,
  NxExecutorContext,
  NxTool,
} from "./nx-executor.types";

/** Options of the tool under test. */
interface ToolOptions {
  readonly configuration?: string;
  readonly fix?: boolean;
}

const execution = new ExecutionService();
const executeAsync = vi.spyOn(execution, "executeAsync");
const service = new NxExecutorService(execution);

/** Prints one failing file a line, or `?` when unsure. */
const TOOL: NxTool<ToolOptions> = {
  buildCommand: ({ options, purpose, roots }) => [
    "tool",
    options.configuration ?? "default",
    purpose,
    ...roots,
  ],
  chargedRoots: ({ stdout }, roots) =>
    stdout === "?" ? undefined : service.holdersOf(stdout.split("\n"), roots),
  fixes: ({ fix }) => fix === true,
  name: "tool",
};

/** The arguments of a batch of one `check` task for each project. */
function batchOf(
  names: string[],
  options: ToolOptions = {},
  context: NxExecutorContext = contextOf(names),
): NxBatchParameters<ToolOptions> {
  return [
    {
      tasks: Object.fromEntries(
        names.map((name) => [`${name}:check`, { target: { project: name } }]),
      ),
    },
    Object.fromEntries(names.map((name) => [`${name}:check`, options])),
    {},
    context,
  ];
}

/** The purposes and roots the tool was run with, one line a run. */
function commands(): string[] {
  return executeAsync.mock.calls.map(([command]) => command.join(" "));
}

/** A context over the named projects, each rooted at `projects/<name>`. */
function contextOf(names: string[], projectName?: string): NxExecutorContext {
  return {
    projectGraph: {
      nodes: Object.fromEntries(
        names.map((name) => [name, { data: { root: `projects/${name}` } }]),
      ),
    },
    projectName,
    root: "/workspace",
  };
}

/** A finished run. */
function printed(
  status: number,
  stdout = "",
  rest: Partial<ExecutionResult> = {},
): ExecutionResult {
  return { status, stderr: "", stdout, timedOut: false, ...rest };
}

const PASSED = { success: true, terminalOutput: "" };

describe(NxExecutorService, () => {
  let written: string;

  beforeEach(() => {
    executeAsync.mockReset();
    written = "";
    vi.spyOn(process.stdout, "write").mockImplementation((chunk) => {
      written += String(chunk);

      return true;
    });
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(NxExecutorService, {
      providers: [{ provide: ExecutionService, useValue: execution }],
    });

    expect(instance).toBeInstanceOf(NxExecutorService);
  });

  describe("runProject", () => {
    it("reports on the project's own root from the workspace root, printing what the tool printed", async () => {
      expect.hasAssertions();

      executeAsync.mockResolvedValue(printed(1, "out\n", { stderr: "why" }));

      await expect(
        service.runProject(TOOL, {}, contextOf(["a"], "a")),
      ).resolves.toStrictEqual({ success: false });
      expect(executeAsync).toHaveBeenCalledExactlyOnceWith(
        ["tool", "default", "report", "projects/a"],
        { cwd: "/workspace" },
      );
      expect(written).toBe("out\nwhy");
    });

    it("fixes when asked to", async () => {
      expect.hasAssertions();

      executeAsync.mockResolvedValue(printed(0));

      await expect(
        service.runProject(TOOL, { fix: true }, contextOf(["a"], "a")),
      ).resolves.toStrictEqual({ success: true });
      expect(commands()).toStrictEqual(["tool default fix projects/a"]);
    });

    it("prints why a tool that never started did not", async () => {
      expect.hasAssertions();

      executeAsync.mockResolvedValue(
        printed(1, "", { failure: { message: "spawn tool ENOENT" } }),
      );
      await service.runProject(TOOL, {}, contextOf(["a"], "a"));

      expect(written).toBe("spawn tool ENOENT");
    });

    it("refuses to run without a project the graph knows", async () => {
      expect.hasAssertions();

      await expect(
        service.runProject(TOOL, {}, contextOf(["a"])),
      ).rejects.toThrow("The tool executor must be run against a project.");
      await expect(
        service.runProject(TOOL, {}, contextOf(["a"], "ghost")),
      ).rejects.toThrow("no project named ghost");
    });
  });

  describe("runBatch", () => {
    it("passes every task from one clean run", async () => {
      expect.hasAssertions();

      executeAsync.mockResolvedValue(printed(0, "projects/a/warning.ts"));

      await expect(
        service.runBatch(TOOL, ...batchOf(["a", "b"])),
      ).resolves.toStrictEqual({ "a:check": PASSED, "b:check": PASSED });
      expect(commands()).toStrictEqual([
        "tool default judge projects/a projects/b",
      ]);
      expect(written).toBe("");
    });

    it("fails only the charged project, with the report of its own run", async () => {
      expect.hasAssertions();

      executeAsync
        .mockResolvedValueOnce(printed(1, "projects/a/x.ts"))
        .mockResolvedValueOnce(
          printed(1, "x.ts is wrong\n", { stderr: "and why" }),
        );

      await expect(
        service.runBatch(TOOL, ...batchOf(["a", "b"])),
      ).resolves.toStrictEqual({
        "a:check": { success: false, terminalOutput: "x.ts is wrong\nand why" },
        "b:check": PASSED,
      });
      expect(commands()[1]).toBe("tool default report projects/a");
      expect(written).toBe("\n> nx run a:check\n\nx.ts is wrong\nand why\n");
    });

    it("keeps a charged project failed when its own run passes", async () => {
      expect.hasAssertions();

      executeAsync
        .mockResolvedValueOnce(printed(1, "projects/a/x.ts"))
        .mockResolvedValueOnce(printed(0));
      const results = await service.runBatch(TOOL, ...batchOf(["a"]));

      expect(results["a:check"]?.success).toBe(false);
      expect(results["a:check"]?.terminalOutput).toContain("did not reproduce");
    });

    it.each([
      ["charges no project judged", "elsewhere/x.ts"],
      ["cannot be read", "?"],
    ])("fails every task when a failing run %s", async (_name, stdout) => {
      expect.hasAssertions();

      executeAsync.mockResolvedValue(
        printed(2, stdout, { stderr: "\nbad configuration" }),
      );
      const results = await service.runBatch(TOOL, ...batchOf(["a", "b"]));

      expect(executeAsync).toHaveBeenCalledTimes(1);
      expect(
        Object.values(results).map(({ success }) => success),
      ).toStrictEqual([false, false]);
      expect(results["a:check"]?.terminalOutput).toBe(
        `tool exited 2 without saying which project judged here failed.\n${stdout}\nbad configuration`,
      );
    });

    it("reads a clean exit's output for a tool that can exit 0 with findings", async () => {
      expect.hasAssertions();

      const judged = { ...TOOL, judgesCleanExit: true };

      executeAsync.mockResolvedValue(printed(0, "projects/a/x.ts"));
      const found = await service.runBatch(judged, ...batchOf(["a", "b"]));

      expect(found["a:check"]?.success).toBe(false);
      expect(found["b:check"]?.success).toBe(true);

      executeAsync.mockResolvedValue(printed(0));

      await expect(
        service.runBatch(judged, ...batchOf(["a"])),
      ).resolves.toStrictEqual({
        "a:check": PASSED,
      });

      executeAsync.mockResolvedValue(printed(0, "?"));
      const unread = await service.runBatch(judged, ...batchOf(["a"]));

      expect(unread["a:check"]?.success).toBe(false);
    });

    it("fixes each project alone by default", async () => {
      expect.hasAssertions();

      executeAsync
        .mockResolvedValueOnce(printed(0, "fixed"))
        .mockResolvedValueOnce(printed(1, "stuck"));

      await expect(
        service.runBatch(TOOL, ...batchOf(["a", "b"], { fix: true })),
      ).resolves.toStrictEqual({
        "a:check": { success: true, terminalOutput: "fixed" },
        "b:check": { success: false, terminalOutput: "stuck" },
      });
      expect(commands()).toStrictEqual([
        "tool default fix projects/a",
        "tool default fix projects/b",
      ]);
    });

    it("fixes every project in one run where the tool allows it, and alone when that fails", async () => {
      expect.hasAssertions();

      const together = { ...TOOL, fixesTogether: true };
      const batch = batchOf(["a", "b"], { fix: true });

      executeAsync.mockResolvedValue(printed(0, "fixed"));

      await expect(service.runBatch(together, ...batch)).resolves.toStrictEqual(
        {
          "a:check": PASSED,
          "b:check": PASSED,
        },
      );
      expect(commands()).toStrictEqual([
        "tool default fix projects/a projects/b",
      ]);

      executeAsync.mockClear();
      executeAsync.mockResolvedValueOnce(printed(1));
      await service.runBatch(together, ...batch);

      expect(commands()).toHaveLength(3);
    });

    it("shares a run between options that amount to the same command, and no others", async () => {
      expect.hasAssertions();

      executeAsync.mockResolvedValue(printed(0));
      const [taskGraph, , overrides, context] = batchOf(["a", "b", "c"]);

      await service.runBatch(
        TOOL,
        taskGraph,
        {
          "a:check": { configuration: "default" },
          "c:check": { configuration: "other" },
        },
        overrides,
        context,
      );

      expect(commands()).toStrictEqual([
        "tool default judge projects/a projects/b",
        "tool other judge projects/c",
      ]);
    });

    it("gives a task with no options of its own the shared overrides", async () => {
      expect.hasAssertions();

      executeAsync.mockResolvedValue(printed(0));
      const [taskGraph] = batchOf(["a"]);

      await service.runBatch(
        TOOL,
        taskGraph,
        {},
        { configuration: "other" },
        contextOf(["a"]),
      );

      expect(commands()).toStrictEqual(["tool other judge projects/a"]);
    });

    it("fails a project the graph does not know without losing its peers", async () => {
      expect.hasAssertions();

      executeAsync.mockResolvedValue(printed(0));

      await expect(
        service.runBatch(
          TOOL,
          ...batchOf(["a", "ghost"], {}, contextOf(["a"])),
        ),
      ).resolves.toStrictEqual({
        "a:check": PASSED,
        "ghost:check": {
          success: false,
          terminalOutput: "The project graph has no project named ghost.",
        },
      });
    });

    it("runs nothing for a batch of no tasks", async () => {
      expect.hasAssertions();
      await expect(
        service.runBatch(TOOL, ...batchOf([])),
      ).resolves.toStrictEqual({});
      expect(executeAsync).not.toHaveBeenCalled();
    });
  });

  describe("charging files to projects", () => {
    const roots = ["projects/a", "projects/b", "projects/a/nested"];

    it("charges every project that holds a file, matching whole path segments", () => {
      expect(
        service.holdersOf(
          ["./projects/a/nested/x.ts", "projects/ab/x.ts"],
          roots,
        ),
      ).toStrictEqual(new Set(["projects/a", "projects/a/nested"]));
    });

    it("charges the projects holding what a pattern finds on either stream", () => {
      expect(
        service.holdersOfFindings(
          { stderr: "projects/b/y.ts: bad", stdout: "projects/a/x.ts: bad\n" },
          /^(\S+): bad$/gmu,
          roots,
        ),
      ).toStrictEqual(new Set(["projects/a", "projects/b"]));
    });

    it("gives a file to the deepest project, counting those in none", () => {
      expect(
        service.ownersOf(
          ["./projects/a/nested/x.ts", "projects/ab/x.ts", "outside.ts"],
          roots,
        ),
      ).toStrictEqual({ owners: new Set(["projects/a/nested"]), strays: 2 });
    });
  });

  it("parses a JSON report, and nothing else", () => {
    expect(service.parseReport('{"issues":[]}')).toStrictEqual({ issues: [] });
    expect(service.parseReport("not json")).toBeUndefined();
  });
});
