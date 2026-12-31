import { describe, expect, it, vi } from "vitest";

import { ExecutionService } from "../../../execution/execution.service";

import {
  createBatchExecutor,
  createProjectExecutor,
} from "./nx-executor.utilities";

import type { Command } from "../../../execution/execution.types";
import type {
  NxExecutorContext,
  NxExecutorRun,
  NxTool,
} from "./nx-executor.types";

/** A tool that echoes its option and roots, and charges every root. */
class EchoTool implements NxTool<string> {
  public readonly name = "echo";

  public buildCommand({ options, roots }: NxExecutorRun<string>): Command {
    return ["echo", options, ...roots];
  }

  public chargedRoots(
    _result: unknown,
    roots: readonly string[],
  ): ReadonlySet<string> {
    return new Set(roots);
  }
}

const CONTEXT: NxExecutorContext = {
  projectGraph: { nodes: { a: { data: { root: "projects/a" } } } },
  projectName: "a",
  root: "/workspace",
};

describe("nx executors", () => {
  const executeAsync = vi
    .spyOn(ExecutionService.prototype, "executeAsync")
    .mockResolvedValue({ status: 0, stderr: "", stdout: "", timedOut: false });

  it("runs the tool over one project", async () => {
    await expect(
      createProjectExecutor(EchoTool)("hello", CONTEXT),
    ).resolves.toStrictEqual({ success: true });

    expect(executeAsync).toHaveBeenCalledExactlyOnceWith(
      ["echo", "hello", "projects/a"],
      { cwd: "/workspace" },
    );
  });

  it("runs the tool over every batched task", async () => {
    await expect(
      createBatchExecutor(EchoTool)(
        { tasks: { "a:lint": { target: { project: "a" } } } },
        { "a:lint": "hello" },
        "",
        CONTEXT,
      ),
    ).resolves.toStrictEqual({
      "a:lint": { success: true, terminalOutput: "" },
    });

    expect(executeAsync).toHaveBeenCalledExactlyOnceWith(
      ["echo", "hello", "projects/a"],
      { cwd: "/workspace" },
    );
  });
});
