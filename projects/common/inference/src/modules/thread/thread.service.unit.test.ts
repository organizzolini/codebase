import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { CheckpointerService } from "../checkpointer/checkpointer.service";

import { ThreadNotFoundError } from "./thread.constants";
import { ThreadService } from "./thread.service";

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
  service: ThreadService;
}> {
  const { instance, mock } = await buildTestingModule(ThreadService, {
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

describe(ThreadService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(ThreadService, {
      mocks: [CheckpointerService],
    });

    expect(instance).toBeInstanceOf(ThreadService);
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
      service.getWholeThread("thread-1", { messagesChannel: "messages" }),
    ).resolves.toMatchObject({
      steps: [{ messages: ["a"], nodes: [], step: 0 }],
    });
  });

  it("renders a thread with no state and no steps as a header and its metadata", async () => {
    expect.hasAssertions();

    const { service } = await build({
      checkpoint: { channel_values: {} },
    } as CheckpointTuple);

    const text = await service.renderThread("thread-1", { format: "markdown" });

    expect(text).toContain("# Thread thread-1");
    expect(text).toContain("## Metadata");
    expect(text).not.toContain("## State");
    expect(text).not.toContain("## Steps");
    expect(text).not.toContain("**Error:**");
  });

  it("renders a step that ran no named node by its number alone", async () => {
    expect.hasAssertions();

    const tuple = {
      checkpoint: { channel_values: { messages: ["a"] } },
    } as unknown as CheckpointTuple;
    const { service } = await build(tuple, [tuple]);

    await expect(
      service.renderThread("thread-1", {
        format: "markdown",
        messagesChannel: "messages",
      }),
    ).resolves.toMatch(/### Step 0\n\n```text\na\n```/u);
  });
});
