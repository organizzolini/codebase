import { Injectable } from "@nestjs/common";

import { CheckpointerService } from "../checkpointer/checkpointer.service";

import { ThreadNotFoundError } from "./thread.constants";
import {
  errorMessageOf,
  fenced,
  messagesAddedAt,
  nodesWaitingAt,
  stateValuesOf,
  statusOf,
} from "./thread.utilities";

import type {
  ListThreadsOptions,
  ReadThreadOptions,
  RenderThreadOptions,
  ThreadDetails,
  ThreadRow,
  ThreadStep,
  ThreadSummary,
} from "./thread.types";
import type { CheckpointTuple } from "@langchain/langgraph";

/**
 * Reads the threads an application's graphs saved: lists them, gets one, lists
 * its steps (the nodes that ran and the messages they added), gets the whole
 * thread, and renders it as JSON or formatted markdown. It knows nothing about
 * what the graphs are for.
 */
@Injectable()
export class ThreadService {
  // 🏗 Dependency Injection

  constructor(private readonly checkpointer: CheckpointerService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** One row per thread, found with SQL because the saver cannot list distinct threads. */
  private async selectThreads({
    limit,
    metadata = {},
    threadId,
  }: ListThreadsOptions & { threadId?: string }): Promise<ThreadRow[]> {
    // The saver's setup creates the checkpoint tables, so it must run before any query of them.
    await this.checkpointer.saver();

    const { schema } = this.checkpointer.connection();

    return this.checkpointer.query<ThreadRow>(
      `SELECT thread_id,
              min(checkpoint ->> 'ts') AS started_at,
              max((metadata ->> 'step')::int) AS last_step,
              (array_agg(metadata ORDER BY checkpoint_id DESC))[1] AS metadata
         FROM "${schema}".checkpoints
        WHERE checkpoint_ns = ''
          AND metadata @> $1::jsonb
          AND ($2::text IS NULL OR thread_id = $2)
        GROUP BY thread_id
        ORDER BY min(checkpoint ->> 'ts') DESC
        LIMIT $3`,
      [JSON.stringify(metadata), threadId ?? null, limit],
    );
  }

  /** One step as markdown: its number and nodes, then its messages. */
  private stepToMarkdown({ messages, nodes, step }: ThreadStep): string {
    const heading = `### Step ${step}${nodes.length === 0 ? "" : ` (${nodes.join(", ")})`}`;

    return [heading, ...messages.map((message) => fenced(message))].join(
      "\n\n",
    );
  }

  /** A row with its newest checkpoint's status and state. */
  private async summarize(row: ThreadRow): Promise<ThreadSummary> {
    const saver = await this.checkpointer.saver();
    const tuple = await saver.getTuple({
      configurable: { thread_id: row.thread_id },
    });

    if (tuple === undefined) {
      throw new ThreadNotFoundError(row.thread_id);
    }

    const errorMessage = errorMessageOf(tuple);

    return {
      ...(errorMessage === undefined ? {} : { errorMessage }),
      metadata: row.metadata,
      startedAt: new Date(row.started_at),
      status: statusOf(tuple),
      stepCount: Math.max(row.last_step, 0),
      threadId: row.thread_id,
      values: stateValuesOf(tuple),
    };
  }

  /** A thread as markdown: header, metadata, state, then each step. */
  private toMarkdown(thread: ThreadDetails): string {
    const rows = [
      `- **Status:** ${thread.status}`,
      `- **Started:** ${thread.startedAt.toISOString()}`,
      `- **Steps:** ${thread.stepCount}`,
      ...(thread.errorMessage === undefined
        ? []
        : [`- **Error:** ${thread.errorMessage}`]),
    ];

    const state = Object.entries(thread.values).map(
      ([channel, value]) => `### ${channel}\n\n${fenced(value)}`,
    );
    const steps = thread.steps.map((step) => this.stepToMarkdown(step));

    return [
      `# Thread ${thread.threadId}`,
      rows.join("\n"),
      `## Metadata\n\n${fenced(thread.metadata)}`,
      ...(state.length === 0 ? [] : ["## State", ...state]),
      ...(steps.length === 0 ? [] : ["## Steps", ...steps]),
    ].join("\n\n");
  }

  // 🌎 Public Methods

  /** One thread's summary; throws if there is no such thread. */
  async getThread(threadId: string): Promise<ThreadSummary> {
    const [row] = await this.selectThreads({ limit: 1, threadId });

    if (row === undefined) {
      throw new ThreadNotFoundError(threadId);
    }

    return this.summarize(row);
  }

  /** The whole thread: its summary and every step; throws if there is no such thread. */
  async getWholeThread(
    threadId: string,
    options: ReadThreadOptions = {},
  ): Promise<ThreadDetails> {
    const summary = await this.getThread(threadId);

    return { ...summary, steps: await this.listSteps(threadId, options) };
  }

  /** The thread's steps, oldest first, with each step's added messages when `messagesChannel` is named. */
  async listSteps(
    threadId: string,
    { messagesChannel }: ReadThreadOptions = {},
  ): Promise<ThreadStep[]> {
    const saver = await this.checkpointer.saver();
    const tuples: CheckpointTuple[] = [];

    for await (const tuple of saver.list({
      configurable: { thread_id: threadId },
    })) {
      tuples.unshift(tuple);
    }

    const steps: ThreadStep[] = [];
    let seen = 0;

    for (const [position, tuple] of tuples.entries()) {
      const messages = messagesAddedAt(tuple, messagesChannel, seen);
      const nodes = nodesWaitingAt(tuples[position - 1]);

      seen += messages.length;

      if (messages.length > 0 || nodes.length > 0) {
        steps.push({ messages, nodes, step: tuple.metadata?.step ?? 0 });
      }
    }

    return steps;
  }

  /** Threads whose metadata contains `metadata`, newest first. */
  async listThreads(options: ListThreadsOptions): Promise<ThreadSummary[]> {
    const rows = await this.selectThreads(options);

    return Promise.all(rows.map(async (row) => this.summarize(row)));
  }

  /** The whole thread written as JSON or formatted markdown. */
  async renderThread(
    threadId: string,
    { format, ...options }: RenderThreadOptions,
  ): Promise<string> {
    const thread = await this.getWholeThread(threadId, options);

    return format === "json"
      ? JSON.stringify(thread, undefined, 2)
      : this.toMarkdown(thread);
  }
}
