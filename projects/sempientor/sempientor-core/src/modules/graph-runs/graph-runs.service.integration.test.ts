import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  CheckpointerModule,
  DailyQuotaExhaustedError,
  ThreadModule,
} from "@codebase/inference";
import { startDatabaseTestingModule } from "@codebase/persistence/testing";

import { GraphRunsService } from "./graph-runs.service";
import { batchRecursionLimit } from "./graph-runs.utilities";

import type { BatchResult, BatchState, GraphRun } from "./graph-runs.types";
import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** Starting Postgres takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/** The batch that ends the run. */
const LAST_BATCH = 5;

/** The batch the quota runs out on. */
const QUOTA_BATCH = 3;

const START: BatchState = { budget: null, cursor: null, processed: 0 };

let database: DatabaseTestingModule;
let graphRuns: GraphRunsService;

/** Runs `run` through to its end, or its first throw, calling `batches` for each batch it runs. */
async function drive(
  run: GraphRun,
  batches: number[],
  options: { readonly failAt?: number } = {},
): Promise<void> {
  const graph = await graphRuns.batchLoop<BatchState>({
    nextBatch: async (
      state: BatchState,
    ): Promise<"done" | BatchResult<BatchState>> => {
      await Promise.resolve();

      const batch = state.processed + 1;

      batches.push(batch);

      if (batch === options.failAt) {
        throw new DailyQuotaExhaustedError(1000);
      }

      return batch > LAST_BATCH
        ? "done"
        : { cursor: String(batch), processed: batch };
    },
  });
  const configuration = {
    ...run.configuration,
    recursionLimit: batchRecursionLimit(null),
  };

  await graph.invoke(run.resumed ? null : { batch: START }, configuration);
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
    const first = await graphRuns.resumeOrStart(key);
    const firstBatches: number[] = [];

    await expect(
      drive(first, firstBatches, { failAt: QUOTA_BATCH }),
    ).rejects.toBeInstanceOf(DailyQuotaExhaustedError);

    const second = await graphRuns.resumeOrStart({
      arguments: { limit: 7 },
      command: "embed",
    });
    const secondBatches: number[] = [];

    await drive(second, secondBatches);

    expect(first.resumed).toBe(false);
    expect(second.resumed).toBe(true);
    expect(second.threadId).toBe(first.threadId);
    expect(firstBatches).toStrictEqual([1, 2, 3]);
    expect(secondBatches).toStrictEqual([3, 4, 5, 6]);
  });

  it("starts a new thread after a completed one", async () => {
    expect.hasAssertions();

    const key = { arguments: { file: "a.jsonl" }, command: "ingest" };
    const first = await graphRuns.resumeOrStart(key);

    await drive(first, []);

    const second = await graphRuns.resumeOrStart(key);

    expect(second.resumed).toBe(false);
    expect(second.threadId).not.toBe(first.threadId);
  });
});
