import { stat } from "node:fs/promises";
import path from "node:path";

import { Annotation, END, START, StateGraph } from "@langchain/langgraph";
import { Injectable } from "@nestjs/common";

import {
  CheckpointerService,
  DailyQuotaExhaustedError,
  ThreadService,
} from "@codebase/inference";

import {
  BATCH_NODE,
  BudgetSpentError,
  GRAPH_RUN_THREAD_LIMIT,
  LINE_BATCH_SIZE,
} from "./graph-runs.constants";
import {
  batchRecursionLimit,
  isBatchSnapshot,
  readLineBatch,
  stableHash,
} from "./graph-runs.utilities";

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
 * Turns a long command into a graph run saved after every batch: finds the
 * unfinished thread of the same command and arguments to resume, or starts a
 * new one, and runs the one-node loop that does a batch per checkpoint. An old
 * unfinished thread is resumed even when a newer one with the same key
 * completed, and runs of one key are not locked against each other.
 */
@Injectable()
export class GraphRunsService {
  // 🏗 Dependency Injection

  constructor(
    private readonly checkpointer: CheckpointerService,
    private readonly threads: ThreadService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The thread's saved batch state and whether it finished. */
  private async readState<State extends BatchState>(
    graph: BatchGraph<State>,
    configuration: GraphRun["configuration"],
  ): Promise<BatchGraphState<State>> {
    const snapshot: unknown = await graph.getState(configuration);

    if (!isBatchSnapshot<State>(snapshot)) {
      throw new TypeError("The thread holds no batch state");
    }

    return snapshot.values;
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

  /** The newest unfinished thread of this command and arguments, else a new thread. */
  async resumeOrStart({
    arguments: input,
    command,
  }: GraphRunKey): Promise<GraphRun> {
    const metadata = { argumentsKey: stableHash(input), command };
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
   * One invocation of a command's graph: resumes or starts its thread with a
   * fresh `budget`, and stops, leaving the thread unfinished, when the budget
   * or the daily quota is spent. Any other error propagates.
   */
  async run<State extends BatchState>(
    graph: BatchGraph<State>,
    key: GraphRunKey,
    { budget, initial }: GraphRunOptions<State>,
  ): Promise<GraphRunOutcome<State>> {
    const { configuration, resumed, threadId } = await this.resumeOrStart(key);
    const bounded = {
      ...configuration,
      recursionLimit: batchRecursionLimit(budget),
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
   * Runs a command over a file's lines, a batch per checkpoint, resuming at
   * the byte offset the last batch reached. The thread is named by the file's
   * name and size, so a changed file starts a new one.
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

        const batch = await readLineBatch(file, Number(cursor ?? 0), batchSize);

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

  /**
   * Computes one answer in a new thread of its own, which records it, and
   * never resumes an earlier thread of the same key: for a command, such as a
   * query, that has no unfinished work to pick up. An error propagates.
   */
  async runOnce<Result extends object>(
    { arguments: input, command }: GraphRunKey,
    compute: () => Promise<Result>,
  ): Promise<Result> {
    const { configuration } = this.checkpointer.startThread({
      argumentsKey: stableHash(input),
      command,
    });
    const graph = await this.batchLoop<OnceState<Result>>({
      nextBatch: async ({ answer }) =>
        answer === null
          ? { answer: await compute(), cursor: null, processed: 1 }
          : "done",
    });
    const bounded = {
      ...configuration,
      recursionLimit: batchRecursionLimit(null),
    };

    await graph.invoke(
      {
        batch: { answer: null, budget: null, cursor: null, processed: 0 },
        finished: false,
      },
      bounded,
    );

    const { batch } = await this.readState(graph, bounded);

    if (batch.answer === null) {
      throw new TypeError("The thread ended without an answer");
    }

    return batch.answer;
  }
}
