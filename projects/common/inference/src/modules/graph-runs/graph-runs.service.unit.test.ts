import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { CheckpointerService } from "../checkpointer/checkpointer.service";
import { ThreadService } from "../thread/thread.service";

import { GraphRunsService } from "./graph-runs.service";
import { LineBatchesService } from "./modules/line-batches/line-batches.service";

import type { BatchGraph, BatchState } from "./graph-runs.types";

describe(GraphRunsService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(GraphRunsService, {
      mocks: [CheckpointerService, LineBatchesService, ThreadService],
    });

    expect(instance).toBeInstanceOf(GraphRunsService);
  });

  it.each([
    ["no values", {}],
    ["values that are not an object", "batch"],
    ["no batch object", { batch: "none", finished: false }],
    ["no boolean finished flag", { batch: {}, finished: "no" }],
  ])("refuses a thread that holds %s", async (_name, values) => {
    const { instance, mock } = await buildTestingModule(GraphRunsService, {
      mocks: [CheckpointerService, LineBatchesService, ThreadService],
    });
    const graph = createMock<BatchGraph<BatchState>>();

    mock(ThreadService).listThreads.mockResolvedValue([]);
    mock(CheckpointerService).startThread.mockReturnValue({
      configuration: { configurable: { thread_id: "thread-1" } },
      threadId: "thread-1",
    });
    graph.getState.mockResolvedValue({
      config: {},
      next: [],
      tasks: [],
      values,
    });

    await expect(
      instance.run(
        graph,
        { arguments: {}, command: "embed" },
        { budget: null, initial: { cursor: null, processed: 0 } },
      ),
    ).rejects.toThrow("The thread holds no batch state");
  });

  // Recorded threads were saved under these keys, so a changed hash would orphan them.
  it.each([
    [{ limit: 7 }, "XglXP19zVT9sixygToT3iVdTzV7eNkByzSR2VJ7vxKQ"],
    [
      { file: "a.jsonl", language: "la", size: 3 },
      "GR9zVdO-0ImXMs8Kp_ygPtRDhDtwQBz7rcvK9M0_8Hw",
    ],
    [
      Object.fromEntries([
        ["size", 3],
        ["language", "la"],
        ["file", "a.jsonl"],
      ]),
      "GR9zVdO-0ImXMs8Kp_ygPtRDhDtwQBz7rcvK9M0_8Hw",
    ],
    [{}, "RBNvo1WzZ4oRRq0W9-hknpT7T8If536DEMBg9hyq_4o"],
  ])(
    "keys the run %j the same in any key order",
    async (input, argumentsKey) => {
      const { instance, mock } = await buildTestingModule(GraphRunsService, {
        mocks: [CheckpointerService, LineBatchesService, ThreadService],
      });

      mock(ThreadService).listThreads.mockResolvedValue([]);
      mock(CheckpointerService).startThread.mockReturnValue({
        configuration: { configurable: { thread_id: "thread-1" } },
        threadId: "thread-1",
      });

      await instance.resumeOrStart({ arguments: input, command: "embed" });

      expect(mock(CheckpointerService).startThread).toHaveBeenCalledWith({
        argumentsKey,
        command: "embed",
      });
    },
  );

  it.each([
    [5, 15],
    [null, Number.MAX_SAFE_INTEGER + 10],
  ])("bounds a budget of %j at %i steps", async (budget, recursionLimit) => {
    const { instance, mock } = await buildTestingModule(GraphRunsService, {
      mocks: [CheckpointerService, LineBatchesService, ThreadService],
    });
    const graph = createMock<BatchGraph<BatchState>>();

    mock(ThreadService).listThreads.mockResolvedValue([]);
    mock(CheckpointerService).startThread.mockReturnValue({
      configuration: { configurable: { thread_id: "thread-1" } },
      threadId: "thread-1",
    });
    graph.getState.mockResolvedValue({
      config: {},
      next: [],
      tasks: [],
      values: {
        batch: { budget, cursor: null, processed: 0 },
        finished: true,
      },
    });

    await instance.run(
      graph,
      { arguments: {}, command: "embed" },
      { budget, initial: { cursor: null, processed: 0 } },
    );

    expect(graph.invoke).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ recursionLimit }),
    );
  });
});
