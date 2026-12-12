import { Annotation, END, START, StateGraph } from "@langchain/langgraph";
import { Injectable } from "@nestjs/common";

import { CheckpointerService, ThreadService } from "@codebase/inference";

import { BATCH_NODE, GRAPH_RUN_THREAD_LIMIT } from "./graph-runs.constants";
import { stableHash } from "./graph-runs.utilities";

import type {
  BatchGraph,
  BatchResult,
  BatchState,
  GraphRun,
  GraphRunKey,
} from "./graph-runs.types";

/**
 * Turns a long command into a graph run saved after every batch: finds the unfinished
 * thread of the same command and arguments to resume, or starts a new one, and
 * builds the one-node loop that runs a batch per checkpoint.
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
        const result = await nextBatch(batch);

        return result === "done"
          ? { finished: true }
          : { batch: { ...batch, ...result }, finished: false };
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
}
