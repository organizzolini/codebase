import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  CheckpointerModule,
  CheckpointerService,
  DailyQuotaExhaustedError,
  ThreadModule,
} from "@codebase/inference";
import { startDatabaseTestingModule } from "@codebase/persistence/testing";

import { GraphRunsService } from "./graph-runs.service";

import type {
  BatchResult,
  BatchState,
  GraphRunKey,
  GraphRunOutcome,
} from "./graph-runs.types";
import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** Starting Postgres takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/** Items the fake command has to process, one a batch. */
const ITEMS = 5;

/** Items a run has processed when the quota runs out, on the first try. */
const QUOTA_AFTER = 2;

let database: DatabaseTestingModule;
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
    database = await startDatabaseTestingModule({
      entities: [],
      imports: [
        CheckpointerModule.forRoot({ project: "sempientor" }),
        ThreadModule.forRoot({ project: "sempientor" }),
      ],
      migrations: [],
      project: "sempientor",
      providers: [GraphRunsService],
    });
    graphRuns = database.module.get(GraphRunsService);
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await database.close();
  });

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

  describe("recordOnce", () => {
    /** The threads the checkpoints hold. */
    async function threads(): Promise<number> {
      const { schema } = database.module.get(CheckpointerService).connection();
      const [row] = await database.dataSource.query<{ count: string }[]>(
        `select count(distinct thread_id) as count from "${schema}".checkpoints`,
      );

      return Number(row?.count);
    }

    it("records each answer in a new thread, resuming none", async () => {
      expect.hasAssertions();

      const key = { arguments: { description: "tired" }, command: "syntax" };
      const before = await threads();

      await graphRuns.recordOnce(key, { value: 1 });
      await graphRuns.recordOnce(key, { value: 2 });

      await expect(threads()).resolves.toBe(before + 2);
    });
  });
});
