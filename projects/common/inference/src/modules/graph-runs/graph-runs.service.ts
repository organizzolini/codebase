import { createHash } from "node:crypto";
import { stat } from "node:fs/promises";
import path from "node:path";

import { Annotation, END, START, StateGraph } from "@langchain/langgraph";
import { Injectable } from "@nestjs/common";

import { CheckpointerService } from "../checkpointer/checkpointer.service";
import { DailyQuotaExhaustedError } from "../rate-limiter/rate-limiter.constants";
import { ThreadService } from "../thread/thread.service";

import {
  BATCH_NODE,
  BudgetSpentError,
  GRAPH_RUN_THREAD_LIMIT,
  LINE_BATCH_SIZE,
  RECURSION_HEADROOM,
} from "./graph-runs.constants";
import { LineBatchesService } from "./modules/line-batches/line-batches.service";

import type {
  BatchGraph,
  BatchGraphState,
  BatchResult,
  BatchState,
  GraphRun,
  GraphRunKey,
  GraphRunOptions,
  GraphRunOutcome,
  OnceState,
  RunFileInput,
  RunFileOutcome,
} from "./graph-runs.types";

/**
 * Turns a long command into a graph run saved after every batch, resuming the
 * newest unfinished thread of the same command and arguments, or starting one.
 *
 * An old unfinished thread resumes even when a newer one completed. Runs of one
 * key are not locked.
 */
@Injectable()
export class GraphRunsService {
  // 🏗 Dependency Injection

  constructor(
    private readonly checkpointer: CheckpointerService,
    private readonly lineBatches: LineBatchesService,
    private readonly threads: ThreadService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The `recursionLimit` that lets a run take `budget` batches: unbounded when `null`. */
  private batchRecursionLimit(budget: null | number): number {
    return (budget ?? Number.MAX_SAFE_INTEGER) + RECURSION_HEADROOM;
  }

  /** Whether a thread snapshot holds the batch loop's state. */
  private isBatchSnapshot<State extends BatchState>(
    value: unknown,
  ): value is { readonly values: BatchGraphState<State> } {
    if (!this.isRecord(value) || !this.isRecord(value["values"])) {
      return false;
    }

    const { values } = value;

    return (
      this.isRecord(values["batch"]) && typeof values["finished"] === "boolean"
    );
  }

  /** Whether the value is a plain object, not an array or `null`. */
  private isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
  }

  /** The thread's saved batch state and whether it finished. */
  private async readState<State extends BatchState>(
    graph: BatchGraph<State>,
    configuration: GraphRun["configuration"],
  ): Promise<BatchGraphState<State>> {
    const snapshot: unknown = await graph.getState(configuration);

    if (!this.isBatchSnapshot<State>(snapshot)) {
      throw new TypeError("The thread holds no batch state");
    }

    return snapshot.values;
  }

  /** A SHA-256 of the value as JSON with every object's keys sorted, so key order never matters. */
  private stableHash(value: unknown): string {
    return createHash("sha256")
      .update(
        JSON.stringify(value, (_key, entry: unknown) =>
          this.withSortedKeys(entry),
        ),
      )
      .digest("base64url");
  }

  /** The value with its keys in order where it is an object, else unchanged. */
  private withSortedKeys(value: unknown): unknown {
    return this.isRecord(value)
      ? Object.fromEntries(
          Object.entries(value).toSorted(([left], [right]) =>
            left.localeCompare(right),
          ),
        )
      : value;
  }

  // 🌎 Public Methods

  /** A graph whose one node runs a batch, saves it, and loops until `nextBatch` says `"done"`. */
  async batchLoop<State extends BatchState>({
    nextBatch,
  }: {
    nextBatch: (state: State) => Promise<"done" | BatchResult<State>>;
  }): Promise<BatchGraph<State>> {
    const state = Annotation.Root({
      batch: Annotation<State>(),
      finished: Annotation<boolean>(),
    });

    return new StateGraph(state)
      .addNode(BATCH_NODE, async ({ batch }) => {
        if (batch.budget !== null && batch.budget <= 0) {
          throw new BudgetSpentError();
        }

        const result = await nextBatch(batch);

        if (result === "done") {
          return { finished: true };
        }

        const spent = result.processed - batch.processed;

        return {
          batch: {
            ...batch,
            ...result,
            budget:
              batch.budget === null ? null : Math.max(batch.budget - spent, 0),
          },
          finished: false,
        };
      })
      .addEdge(START, BATCH_NODE)
      .addConditionalEdges(BATCH_NODE, ({ finished }) =>
        finished ? END : BATCH_NODE,
      )
      .compile({ checkpointer: await this.checkpointer.saver() });
  }

  /**
   * Records one answer in a new thread, never resumed; computed first, so a
   * failure leaves no thread.
   */
  async recordOnce(
    { arguments: input, command }: GraphRunKey,
    answer: object,
  ): Promise<void> {
    const { configuration } = this.checkpointer.startThread({
      argumentsKey: this.stableHash(input),
      command,
    });
    const graph = await this.batchLoop<OnceState>({
      nextBatch: async ({ answer: recorded }) => {
        await Promise.resolve();

        return recorded === null
          ? { answer, cursor: null, processed: 1 }
          : "done";
      },
    });

    await graph.invoke(
      {
        batch: { answer: null, budget: null, cursor: null, processed: 0 },
        finished: false,
      },
      { ...configuration, recursionLimit: this.batchRecursionLimit(null) },
    );
  }

  /** The newest unfinished thread of this command and arguments, else a new thread. */
  async resumeOrStart({
    arguments: input,
    command,
  }: GraphRunKey): Promise<GraphRun> {
    const metadata = { argumentsKey: this.stableHash(input), command };
    const found = await this.threads.listThreads({
      limit: GRAPH_RUN_THREAD_LIMIT,
      metadata,
    });
    const unfinished = found.find(({ status }) => status !== "completed");

    if (unfinished !== undefined) {
      return {
        ...this.checkpointer.startThread(metadata, unfinished.threadId),
        resumed: true,
      };
    }

    return { ...this.checkpointer.startThread(metadata), resumed: false };
  }

  /**
   * One invocation: resumes or starts the thread with a fresh `budget`,
   * stopping unfinished when the budget or daily quota is spent.
   */
  async run<State extends BatchState>(
    graph: BatchGraph<State>,
    key: GraphRunKey,
    { budget, initial }: GraphRunOptions<State>,
  ): Promise<GraphRunOutcome<State>> {
    const { configuration, resumed, threadId } = await this.resumeOrStart(key);
    const bounded = {
      ...configuration,
      recursionLimit: this.batchRecursionLimit(budget),
    };
    let stoppedBy: GraphRunOutcome<State>["stoppedBy"];

    try {
      if (resumed) {
        const { batch } = await this.readState(graph, bounded);

        await graph.updateState(
          bounded,
          { batch: { ...batch, budget } },
          BATCH_NODE,
        );
        await graph.invoke(null, bounded);
      } else {
        await graph.invoke(
          { batch: { ...initial, budget }, finished: false },
          bounded,
        );
      }
    } catch (error) {
      if (error instanceof BudgetSpentError) {
        stoppedBy = "budget";
      } else if (error instanceof DailyQuotaExhaustedError) {
        stoppedBy = "quota";
      } else {
        throw error;
      }
    }

    const { batch, finished } = await this.readState(graph, bounded);

    return {
      finished,
      resumed,
      state: batch,
      ...(stoppedBy === undefined ? {} : { stoppedBy }),
      threadId,
    };
  }

  /**
   * Runs a command over a file's lines, a batch per checkpoint, resuming at the
   * last byte offset. A changed file starts anew.
   */
  async runFile<Result>({
    arguments: extra = {},
    batchSize = LINE_BATCH_SIZE,
    command,
    commit,
    file,
  }: RunFileInput<Result>): Promise<RunFileOutcome<Result>> {
    const { size } = await stat(file);
    const results: Result[] = [];
    let resumedFrom: number | undefined;
    const graph = await this.batchLoop<BatchState>({
      nextBatch: async ({ cursor, processed }) => {
        resumedFrom ??= processed;

        const batch = await this.lineBatches.read(
          file,
          Number(cursor ?? 0),
          batchSize,
        );

        if (batch.lines.length === 0) {
          return "done";
        }

        results.push(await commit(batch.lines));

        return {
          cursor: String(batch.nextByteOffset),
          processed: processed + batch.lines.length,
        };
      },
    });

    await this.run(
      graph,
      {
        arguments: { ...extra, file: path.basename(file), size },
        command,
      },
      { budget: null, initial: { cursor: null, processed: 0 } },
    );

    return { results, resumedFrom: resumedFrom ?? 0 };
  }
}
