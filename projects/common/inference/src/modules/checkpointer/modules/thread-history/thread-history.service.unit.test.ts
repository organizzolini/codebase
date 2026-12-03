import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { CheckpointerService } from "../../checkpointer.service";

import { ThreadNotFoundError } from "./thread-history.constants";
import { ThreadHistoryService } from "./thread-history.service";

import type { CheckpointTuple } from "@langchain/langgraph";

type Saver = Awaited<ReturnType<CheckpointerService["saver"]>>;

const CONNECTION = {
  database: "database",
  host: "localhost",
  password: "password",
  port: 5432,
  schema: "history",
  username: "username",
};
const ROW = {
  last_step: 2,
  metadata: { application: "demo" },
  started_at: "2026-12-02T10:00:00.000Z",
  thread_id: "thread-1",
};

async function build(
  tuple: CheckpointTuple | undefined,
  tuples: CheckpointTuple[] = [],
): Promise<{
  checkpointer: ReturnType<typeof createMock<CheckpointerService>>;
  service: ThreadHistoryService;
}> {
  const { instance, mock } = await buildTestingModule(ThreadHistoryService, {
    mocks: [CheckpointerService],
  });
  const checkpointer = mock(CheckpointerService);

  checkpointer.connection.mockReturnValue(CONNECTION);
  checkpointer.query.mockResolvedValue([ROW]);
  checkpointer.saver.mockResolvedValue(
    createMock<Saver>({
      getTuple: vi.fn<Saver["getTuple"]>().mockResolvedValue(tuple),
      list: async function* list() {
        await Promise.resolve();
        yield* tuples;
      },
    }),
  );

  return { checkpointer, service: instance };
}

describe(ThreadHistoryService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(ThreadHistoryService, {
      mocks: [CheckpointerService],
    });

    expect(instance).toBeInstanceOf(ThreadHistoryService);
  });

  it("lists every thread when no metadata is asked for", async () => {
    expect.hasAssertions();

    const { checkpointer, service } = await build({
      checkpoint: { channel_values: {} },
    } as CheckpointTuple);

    await service.listThreads({ limit: 5 });

    expect(checkpointer.query).toHaveBeenCalledWith(expect.any(String), [
      "{}",
      null,
      5,
    ]);
  });

  it("fails when a listed thread has no checkpoint left to read", async () => {
    expect.hasAssertions();

    const { service } = await build(undefined);

    await expect(service.listThreads({ limit: 5 })).rejects.toThrow(
      new ThreadNotFoundError("thread-1"),
    );
  });

  it("counts a step without metadata as the first", async () => {
    expect.hasAssertions();

    const tuple = {
      checkpoint: { channel_values: { messages: ["a"] } },
    } as unknown as CheckpointTuple;
    const { service } = await build(tuple, [tuple]);

    await expect(
      service.readThread("thread-1", { messagesChannel: "messages" }),
    ).resolves.toMatchObject({ steps: [{ messages: ["a"], step: 0 }] });
  });
});
