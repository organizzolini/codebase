import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  CHECKPOINTER_DATABASE_TIMEOUT_MILLISECONDS,
  startCheckpointerDatabase,
} from "../../../testing/checkpointer-database.fixture";
import {
  removeLineFiles,
  writeLineFile,
} from "../../../testing/line-files.fixture";
import { DailyQuotaExhaustedError } from "../rate-limiter/rate-limiter.constants";
import { ThreadService } from "../thread/thread.service";

import { GraphRunsService } from "./graph-runs.service";

import type { CheckpointerDatabase } from "../../../testing/checkpointer-database.fixture";
import type {
  BatchResult,
  BatchState,
  GraphRunKey,
  GraphRunOutcome,
} from "./graph-runs.types";

/** Items the fake command has to process, one a batch. */
const ITEMS = 5;

/** The hash already recorded for a limit of 7. */
const RECORDED_HASH = "XglXP19zVT9sixygToT3iVdTzV7eNkByzSR2VJ7vxKQ";

/** Items processed when the quota runs out on the first try. */
const QUOTA_AFTER = 2;

let database: CheckpointerDatabase;
let graphRuns: GraphRunsService;

/** One invocation of the fake command: `starts` gets the items done before each batch it runs. */
async function runCommand(
  key: GraphRunKey,
  starts: number[],
  options: { readonly budget: null | number; readonly quotaOnce?: boolean },
): Promise<GraphRunOutcome<BatchState>> {
  let quotaPending = options.quotaOnce === true;
  const graph = await graphRuns.batchLoop<BatchState>({
    nextBatch: async (
      state: BatchState,
    ): Promise<"done" | BatchResult<BatchState>> => {
      await Promise.resolve();
      starts.push(state.processed);

      if (quotaPending && state.processed === QUOTA_AFTER) {
        quotaPending = false;

        throw new DailyQuotaExhaustedError(1000);
      }

      return state.processed >= ITEMS
        ? "done"
        : {
            cursor: String(state.processed + 1),
            processed: state.processed + 1,
          };
    },
  });

  return graphRuns.run(graph, key, {
    budget: options.budget,
    initial: { cursor: null, processed: 0 },
  });
}

describe(GraphRunsService, () => {
  beforeAll(async () => {
    database = await startCheckpointerDatabase();
    graphRuns = database.module.get(GraphRunsService);
  }, CHECKPOINTER_DATABASE_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await removeLineFiles();
    await database.close();
  }, CHECKPOINTER_DATABASE_TIMEOUT_MILLISECONDS);

  it("resumes the unfinished thread after a quota stop", async () => {
    expect.hasAssertions();

    const key = { arguments: { limit: 7 }, command: "embed" };
    const firstStarts: number[] = [];
    const secondStarts: number[] = [];
    const first = await runCommand(key, firstStarts, {
      budget: null,
      quotaOnce: true,
    });
    const second = await runCommand(key, secondStarts, { budget: null });

    expect(first).toMatchObject({
      finished: false,
      resumed: false,
      stoppedBy: "quota",
    });
    expect(second).toMatchObject({ finished: true, resumed: true });
    expect(second.threadId).toBe(first.threadId);
    expect(firstStarts).toStrictEqual([0, 1, 2]);
    expect(secondStarts).toStrictEqual([2, 3, 4, 5]);
  });

  it("stops at the budget and resumes with a fresh one", async () => {
    expect.hasAssertions();

    const key = { arguments: { limit: 2 }, command: "assay" };
    const starts: number[] = [];
    const first = await runCommand(key, starts, { budget: 2 });
    const second = await runCommand(key, starts, { budget: 2 });
    const third = await runCommand(key, starts, { budget: 2 });

    expect(first).toMatchObject({ finished: false, stoppedBy: "budget" });
    expect(first.state.processed).toBe(2);
    expect(second).toMatchObject({
      finished: false,
      resumed: true,
      stoppedBy: "budget",
    });
    expect(second.state.processed).toBe(4);
    expect(second.threadId).toBe(first.threadId);
    expect(third).toMatchObject({ finished: true, resumed: true });
    expect(third.threadId).toBe(first.threadId);
    expect(starts).toStrictEqual([0, 1, 2, 3, 4, 5]);
  });

  it("starts a new thread after a completed one", async () => {
    expect.hasAssertions();

    const key = { arguments: { file: "a.jsonl" }, command: "ingest" };
    const first = await runCommand(key, [], { budget: null });
    const second = await runCommand(key, [], { budget: null });

    expect(first.finished).toBe(true);
    expect(second.resumed).toBe(false);
    expect(second.threadId).not.toBe(first.threadId);
  });

  it("starts a new thread for different arguments", async () => {
    expect.hasAssertions();

    const first = await runCommand(
      { arguments: { limit: 1 }, command: "induce" },
      [],
      { budget: 1 },
    );
    const second = await runCommand(
      { arguments: { limit: 2 }, command: "induce" },
      [],
      { budget: 1 },
    );

    expect(first.finished).toBe(false);
    expect(second.resumed).toBe(false);
    expect(second.threadId).not.toBe(first.threadId);
  });

  it("saves the thread under the recorded run key and batch shape", async () => {
    expect.hasAssertions();

    const outcome = await runCommand(
      { arguments: { limit: 7 }, command: "pinned" },
      [],
      { budget: null },
    );
    const threads = database.module.get(ThreadService);
    const thread = await threads.getThread(outcome.threadId);

    expect(thread.metadata).toMatchObject({
      argumentsKey: RECORDED_HASH,
      command: "pinned",
    });
    expect(thread.values).toStrictEqual({
      batch: { budget: null, cursor: "5", processed: 5 },
      finished: true,
    });
  });

  describe("runFile", () => {
    it("commits the file's lines a batch at a time, in order", async () => {
      expect.hasAssertions();

      const file = await writeLineFile("one\ntwo\nthree\n");
      const outcome = await graphRuns.runFile({
        batchSize: 2,
        command: "read",
        commit: async (lines) => {
          await Promise.resolve();

          return lines;
        },
        file,
      });

      expect(outcome).toStrictEqual({
        results: [["one", "two"], ["three"]],
        resumedFrom: 0,
      });
    });

    it("throws a failed batch's error, then resumes at that batch", async () => {
      expect.hasAssertions();

      const file = await writeLineFile("one\ntwo\nthree\n");
      const committed: string[] = [];
      let failing = true;
      const input = {
        arguments: { language: "la" },
        batchSize: 1,
        command: "read-failing",
        commit: async (lines: readonly string[]): Promise<number> => {
          await Promise.resolve();

          if (failing && lines[0] === "two") {
            failing = false;

            throw new Error("The database went away");
          }

          committed.push(...lines);

          return lines.length;
        },
        file,
      };

      await expect(graphRuns.runFile(input)).rejects.toThrow(
        "The database went away",
      );
      await expect(graphRuns.runFile(input)).resolves.toStrictEqual({
        results: [1, 1],
        resumedFrom: 1,
      });
      expect(committed).toStrictEqual(["one", "two", "three"]);
    });
  });

  describe("recordOnce", () => {
    /** The threads recorded for the command. */
    async function recorded(): Promise<number> {
      const found = await database.module
        .get(ThreadService)
        .listThreads({ limit: 100, metadata: { command: "syntax" } });

      return found.length;
    }

    it("records each answer in a new thread, resuming none", async () => {
      expect.hasAssertions();

      const key = { arguments: { description: "tired" }, command: "syntax" };
      const before = await recorded();

      await graphRuns.recordOnce(key, { value: 1 });
      await graphRuns.recordOnce(key, { value: 2 });

      await expect(recorded()).resolves.toBe(before + 2);
    });
  });
});
