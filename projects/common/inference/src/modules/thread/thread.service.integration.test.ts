import { Annotation, END, START, StateGraph } from "@langchain/langgraph";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  CHECKPOINTER_DATABASE_TIMEOUT_MILLISECONDS,
  startCheckpointerDatabase,
} from "../../../testing/checkpointer-database.fixture";
import { CheckpointerService } from "../checkpointer/checkpointer.service";

import { ThreadNotFoundError } from "./thread.constants";
import { ThreadService } from "./thread.service";

import type { CheckpointerDatabase } from "../../../testing/checkpointer-database.fixture";

const STATE = Annotation.Root({
  messages: Annotation<string[]>({
    default: () => [],
    reducer: (current, update) => [...current, ...update],
  }),
  total: Annotation<number>({
    default: () => 0,
    reducer: (current, update) => current + update,
  }),
});

let checkpointer: CheckpointerService;
let database: CheckpointerDatabase;
let threads: ThreadService;

/** Runs a two-node graph as a thread; a failing second node or an interrupt before it ends the run early. */
async function runThread(
  metadata: Record<string, unknown>,
  how: "complete" | "fail" | "interrupt",
): Promise<string> {
  const saver = await checkpointer.saver();
  const { configuration, threadId } = checkpointer.startThread(metadata);
  const graph = new StateGraph(STATE)
    .addNode("one", () => ({ messages: ["first"], total: 1 }))
    .addNode("two", () => {
      if (how === "fail") {
        throw new Error("the second step broke");
      }

      return { messages: ["second", "third"], total: 2 };
    })
    .addEdge(START, "one")
    .addEdge("one", "two")
    .addEdge("two", END)
    .compile({
      checkpointer: saver,
      ...(how === "interrupt" ? { interruptBefore: ["two"] } : {}),
    });

  await graph.invoke({}, configuration).catch((error: unknown) => {
    if (!(error instanceof Error) || how !== "fail") {
      throw error;
    }
  });

  return threadId;
}

describe(ThreadService, () => {
  beforeAll(async (): Promise<void> => {
    database = await startCheckpointerDatabase();
    checkpointer = database.module.get(CheckpointerService);
    threads = database.module.get(ThreadService);
  }, CHECKPOINTER_DATABASE_TIMEOUT_MILLISECONDS);

  afterAll(async (): Promise<void> => {
    await database.close();
  }, CHECKPOINTER_DATABASE_TIMEOUT_MILLISECONDS);

  it("reads a completed thread: its metadata, state and steps", async () => {
    expect.hasAssertions();

    const threadId = await runThread({ application: "demo" }, "complete");
    const thread = await threads.getWholeThread(threadId, {
      messagesChannel: "messages",
    });

    expect(thread).toMatchObject({
      metadata: { application: "demo", source: "loop" },
      status: "completed",
      stepCount: 2,
      threadId,
      values: { messages: ["first", "second", "third"], total: 3 },
    });
    expect(thread.errorMessage).toBeUndefined();
    expect(thread.steps).toStrictEqual([
      { messages: [], nodes: ["__start__"], step: 0 },
      { messages: ["first"], nodes: ["one"], step: 1 },
      { messages: ["second", "third"], nodes: ["two"], step: 2 },
    ]);
    expect(thread.startedAt.getTime()).toBeGreaterThan(0);
  });

  it("reads a failed thread with the message of the step that broke", async () => {
    expect.hasAssertions();

    const threadId = await runThread({ application: "demo" }, "fail");
    const thread = await threads.getThread(threadId);

    expect(thread).toMatchObject({
      errorMessage: "the second step broke",
      status: "failed",
      stepCount: 1,
      values: { messages: ["first"], total: 1 },
    });
  });

  it("reads a thread that stopped midway as incomplete", async () => {
    expect.hasAssertions();

    const threadId = await runThread({ application: "demo" }, "interrupt");

    await expect(threads.getThread(threadId)).resolves.toMatchObject({
      status: "incomplete",
      values: { total: 1 },
    });
  });

  it("lists the steps of a thread, with messages only when a channel is named", async () => {
    expect.hasAssertions();

    const threadId = await runThread({ application: "demo" }, "complete");

    await expect(threads.listSteps(threadId)).resolves.toStrictEqual([
      { messages: [], nodes: ["__start__"], step: 0 },
      { messages: [], nodes: ["one"], step: 1 },
      { messages: [], nodes: ["two"], step: 2 },
    ]);
    await expect(
      threads.listSteps(threadId, { messagesChannel: "messages" }),
    ).resolves.toHaveLength(3);
  });

  it("renders a thread as JSON that parses back to the thread", async () => {
    expect.hasAssertions();

    const threadId = await runThread({ application: "demo" }, "complete");
    const text = await threads.renderThread(threadId, {
      format: "json",
      messagesChannel: "messages",
    });

    expect(JSON.parse(text)).toMatchObject({
      metadata: { application: "demo" },
      status: "completed",
      steps: [{ nodes: ["__start__"] }, { messages: ["first"] }, {}],
      threadId,
      values: { messages: ["first", "second", "third"], total: 3 },
    });
  });

  it("renders a thread as markdown: header, metadata, state and steps", async () => {
    expect.hasAssertions();

    const threadId = await runThread({ application: "demo" }, "fail");
    const text = await threads.renderThread(threadId, {
      format: "markdown",
      messagesChannel: "messages",
    });

    expect(text).toContain(`# Thread ${threadId}`);
    expect(text).toContain("- **Status:** failed");
    expect(text).toContain("- **Error:** the second step broke");
    expect(text).toContain("## Metadata");
    expect(text).toContain("### messages");
    expect(text).toContain("## Steps");
    expect(text).toContain("### Step 1 (one)");
    expect(text).toContain("first");
  });

  it("names the id of a thread that is not there", async () => {
    expect.hasAssertions();

    await expect(threads.getThread("no-such-thread")).rejects.toThrow(
      new ThreadNotFoundError("no-such-thread"),
    );
    await expect(threads.getThread("no-such-thread")).rejects.toThrow(
      "No thread has the id no-such-thread",
    );
  });

  it("lists threads newest first, filtered by metadata and limited", async () => {
    expect.hasAssertions();

    const first = await runThread({ group: "listed", kind: "one" }, "complete");
    const second = await runThread({ group: "listed", kind: "two" }, "fail");
    const third = await runThread(
      { group: "listed", kind: "one" },
      "interrupt",
    );
    await runThread({ group: "other" }, "complete");

    const all = await threads.listThreads({
      limit: 10,
      metadata: { group: "listed" },
    });
    const ones = await threads.listThreads({
      limit: 10,
      metadata: { group: "listed", kind: "one" },
    });
    const newest = await threads.listThreads({
      limit: 1,
      metadata: { group: "listed" },
    });

    expect(all.map(({ threadId }) => threadId)).toStrictEqual([
      third,
      second,
      first,
    ]);
    expect(all.map(({ status }) => status)).toStrictEqual([
      "incomplete",
      "failed",
      "completed",
    ]);
    expect(ones.map(({ threadId }) => threadId)).toStrictEqual([third, first]);
    expect(newest.map(({ threadId }) => threadId)).toStrictEqual([third]);
    expect(newest[0]?.metadata).toMatchObject({ group: "listed", kind: "one" });
  });

  it("lists every thread when no metadata is given", async () => {
    expect.hasAssertions();

    await expect(threads.listThreads({ limit: 100 })).resolves.not.toHaveLength(
      0,
    );
  });

  describe("on a database with no checkpoint tables", () => {
    let emptyDatabase: CheckpointerDatabase;
    let emptyThreads: ThreadService;

    beforeAll(async (): Promise<void> => {
      emptyDatabase = await startCheckpointerDatabase();
      emptyThreads = emptyDatabase.module.get(ThreadService);
    }, CHECKPOINTER_DATABASE_TIMEOUT_MILLISECONDS);

    afterAll(async (): Promise<void> => {
      await emptyDatabase.close();
    }, CHECKPOINTER_DATABASE_TIMEOUT_MILLISECONDS);

    it("lists no threads", async () => {
      await expect(
        emptyThreads.listThreads({ limit: 5 }),
      ).resolves.toStrictEqual([]);
    });

    it("does not find a thread, with the not-found error rather than a SQL error", async () => {
      await expect(
        emptyThreads.getThread("4b1f6f0e-6a53-4c43-a1c1-0f3d2f5b7a11"),
      ).rejects.toBeInstanceOf(ThreadNotFoundError);
    });
  });
});
