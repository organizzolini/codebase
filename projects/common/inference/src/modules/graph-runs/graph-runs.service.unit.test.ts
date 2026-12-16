import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { CheckpointerService } from "../checkpointer/checkpointer.service";
import { ThreadService } from "../thread/thread.service";

import { GraphRunsService } from "./graph-runs.service";

import type { BatchGraph, BatchState } from "./graph-runs.types";

describe(GraphRunsService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(GraphRunsService, {
      mocks: [CheckpointerService, ThreadService],
    });

    expect(instance).toBeInstanceOf(GraphRunsService);
  });

  it("refuses a thread that holds no batch state", async () => {
    const { instance, mock } = await buildTestingModule(GraphRunsService, {
      mocks: [CheckpointerService, ThreadService],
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
      values: {},
    });

    await expect(
      instance.run(
        graph,
        { arguments: {}, command: "embed" },
        { budget: null, initial: { cursor: null, processed: 0 } },
      ),
    ).rejects.toThrow("The thread holds no batch state");
  });
});
