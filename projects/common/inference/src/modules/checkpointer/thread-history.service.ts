import { Injectable } from "@nestjs/common";

import { CheckpointerService } from "./checkpointer.service";
import { ThreadNotFoundError } from "./thread-history.constants";
import {
  errorMessageOf,
  messagesFrom,
  stateValuesOf,
  statusOf,
} from "./thread-history.utilities";

import type {
  ListThreadsOptions,
  ReadThreadOptions,
  ThreadDetails,
  ThreadRow,
  ThreadStep,
  ThreadSummary,
} from "./thread-history.types";
import type { CheckpointTuple } from "@langchain/langgraph";

/**
 * Finds the threads an application's graphs saved and reads one back: its
 * metadata, whether it completed, failed or stopped midway, its newest state
 * and, on request, the messages of each step. It knows nothing about what the
 * graphs are for.
 */
@Injectable()
export class ThreadHistoryService {
  // 🏗 Dependency Injection

  constructor(private readonly checkpointer: CheckpointerService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The messages each step added, oldest step first. */
  private async readSteps(
    threadId: string,
    channel: string,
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

    for (const tuple of tuples) {
      const added = messagesFrom(
        tuple.checkpoint.channel_values[channel],
      ).slice(seen);

      if (added.length > 0) {
        steps.push({ messages: added, step: tuple.metadata?.step ?? 0 });
        seen += added.length;
      }
    }

    return steps;
  }

  /**
   * One row per thread, found with SQL: the saver can list checkpoints but
   * not distinct threads, so this groups them and reads the start and size.
   */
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

  // 🌎 Public Methods

  /** Threads whose metadata contains `metadata`, newest first. */
  async listThreads(options: ListThreadsOptions): Promise<ThreadSummary[]> {
    const rows = await this.selectThreads(options);

    return Promise.all(rows.map(async (row) => this.summarize(row)));
  }

  /** One thread, with each step's messages when `messagesChannel` is named; throws if there is no such thread. */
  async readThread(
    threadId: string,
    options: ReadThreadOptions = {},
  ): Promise<ThreadDetails> {
    const [row] = await this.selectThreads({ limit: 1, threadId });

    if (row === undefined) {
      throw new ThreadNotFoundError(threadId);
    }

    const summary = await this.summarize(row);

    return options.messagesChannel === undefined
      ? summary
      : {
          ...summary,
          steps: await this.readSteps(threadId, options.messagesChannel),
        };
  }
}
