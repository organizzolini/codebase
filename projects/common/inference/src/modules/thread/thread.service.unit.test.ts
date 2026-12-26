import { createMock } from "@golevelup/ts-vitest";
import { beforeAll, describe, expect, it, vi } from "vitest";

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

function tupleOf(
  channelValues: Record<string, unknown>,
  pendingWrites: [string, string, unknown][] = [],
): CheckpointTuple {
  return {
    checkpoint: { channel_values: channelValues },
    config: {},
    pendingWrites,
  } as unknown as CheckpointTuple;
}

describe(ThreadService, () => {
  let service: ThreadService;

  beforeAll(async () => {
    ({ service } = await build(undefined));
  });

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

  describe("statusOf", () => {
    it("is completed when no node is waiting", () => {
      expect(service.statusOf(tupleOf({ total: 3 }))).toBe("completed");
    });

    it("is incomplete when a node is waiting", () => {
      expect(service.statusOf(tupleOf({ "branch:to:two": null }))).toBe(
        "incomplete",
      );
    });

    it("is incomplete when only the input was saved", () => {
      expect(service.statusOf(tupleOf({ __start__: {} }))).toBe("incomplete");
    });

    it("is failed when an error was recorded, even with a node waiting", () => {
      expect(
        service.statusOf(
          tupleOf({ "branch:to:two": null }, [
            ["task", "__error__", { message: "boom", name: "Error" }],
          ]),
        ),
      ).toBe("failed");
    });
  });

  describe("errorMessageOf", () => {
    it("reads the recorded message", () => {
      expect(
        service.errorMessageOf(
          tupleOf({}, [["task", "__error__", { message: "boom" }]]),
        ),
      ).toBe("boom");
    });

    it("is undefined without an error, or when the error has no message", () => {
      expect(service.errorMessageOf(tupleOf({}))).toBeUndefined();
      expect(
        service.errorMessageOf(tupleOf({}, [["task", "__error__", "boom"]])),
      ).toBeUndefined();
    });

    it("is undefined when the checkpoint has no pending writes", () => {
      expect(
        service.errorMessageOf({ checkpoint: { channel_values: {} } } as never),
      ).toBeUndefined();
    });
  });

  describe("hasNextTask", () => {
    it("looks for the trigger channels", () => {
      expect(service.hasNextTask(tupleOf({ "branch:to:x": null }))).toBe(true);
      expect(service.hasNextTask(tupleOf({ branch: 1 }))).toBe(false);
    });
  });

  describe("stateValuesOf", () => {
    it("drops LangGraph's own channels", () => {
      expect(
        service.stateValuesOf(tupleOf({ "branch:to:x": null, name: "state" })),
      ).toStrictEqual({ name: "state" });
    });
  });

  describe("messagesFrom", () => {
    it("reads a list and treats anything else as empty", () => {
      expect(service.messagesFrom(["a", 1])).toStrictEqual(["a", 1]);
      expect(service.messagesFrom("a")).toStrictEqual([]);
      expect(service.messagesFrom(undefined)).toStrictEqual([]);
    });
  });

  describe("messagesAddedAt", () => {
    it("reads what the channel gained beyond the messages already seen", () => {
      expect(
        service.messagesAddedAt(
          tupleOf({ messages: ["a", "b", "c"] }),
          "messages",
          1,
        ),
      ).toStrictEqual(["b", "c"]);
    });

    it("is empty without a channel", () => {
      expect(
        service.messagesAddedAt(tupleOf({ messages: ["a"] }), undefined, 0),
      ).toStrictEqual([]);
    });
  });

  describe("nodesWaitingAt", () => {
    it("names the nodes the trigger channels will run, and the entry point", () => {
      expect(
        service.nodesWaitingAt(
          tupleOf({ __start__: {}, "branch:to:one": null, "branch:to:two": 1 }),
        ),
      ).toStrictEqual(["__start__", "one", "two"]);
    });

    it("is empty without a checkpoint", () => {
      expect(service.nodesWaitingAt(undefined)).toStrictEqual([]);
    });
  });

  describe("fenced", () => {
    it("fences text as it is and anything else as JSON", () => {
      expect(service.fenced("hello")).toBe("```text\nhello\n```");
      expect(service.fenced({ a: 1 })).toBe('```json\n{\n  "a": 1\n}\n```');
    });

    it("uses a fence longer than any run of backticks inside", () => {
      expect(service.fenced("a ```` b")).toBe("`````text\na ```` b\n`````");
    });
  });
});
