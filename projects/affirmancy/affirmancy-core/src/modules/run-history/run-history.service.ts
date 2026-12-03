import { Injectable } from "@nestjs/common";

import { ThreadHistoryService, ThreadNotFoundError } from "@codebase/inference";

import { RUN_APPLICATION } from "../research-graph/research-graph.constants";

import { MODEL_CALLS_CHANNEL, RunNotFoundError } from "./run-history.constants";
import {
  combinationsOf,
  documentsOf,
  parseRun,
  runViewExtrasOf,
  tokenUsageOf,
  toRunRow,
} from "./run-history.utilities";

import type {
  ListRunsOptions,
  RunRow,
  RunView,
  ViewRunOptions,
} from "./run-history.types";
import type { ThreadDetails } from "@codebase/inference";

/**
 * Lists the runs the graphs saved and reads one back as typed sections:
 * sources, documents, the affirmations judged per combination, and usage. A
 * run is a thread of the application's checkpoints, and nothing about it is
 * stored beside them.
 */
@Injectable()
export class RunHistoryService {
  // 🏗 Dependency Injection

  constructor(private readonly threadHistory: ThreadHistoryService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The thread, or `RunNotFoundError` when it is unknown or another application's. */
  private async readRun(
    threadId: string,
    options: ViewRunOptions,
  ): Promise<ThreadDetails> {
    try {
      return await this.threadHistory.readThread(
        threadId,
        options.includeMessages === true
          ? { messagesChannel: MODEL_CALLS_CHANNEL }
          : {},
      );
    } catch (error) {
      throw error instanceof ThreadNotFoundError
        ? new RunNotFoundError(threadId)
        : error;
    }
  }

  // 🌎 Public Methods

  /** The runs matching the filters, newest first. */
  async listRuns({
    kind,
    limit,
    subjectSlug,
  }: ListRunsOptions): Promise<RunRow[]> {
    const threads = await this.threadHistory.listThreads({
      limit,
      metadata: {
        application: RUN_APPLICATION,
        ...(kind === undefined ? {} : { kind }),
        ...(subjectSlug === undefined ? {} : { subjectSlug }),
      },
    });

    return threads.flatMap((thread) => toRunRow(thread) ?? []);
  }

  /** One run in full; throws `RunNotFoundError` naming the id when there is none. */
  async viewRun(
    threadId: string,
    options: ViewRunOptions = {},
  ): Promise<RunView> {
    const thread = await this.readRun(threadId, options);
    const run = parseRun(thread);
    const row = toRunRow(thread);

    if (run === undefined || row === undefined) {
      throw new RunNotFoundError(threadId);
    }

    return {
      ...row,
      combinations: combinationsOf(run.state),
      documents: documentsOf(run.metadata.kind, run.state),
      ...runViewExtrasOf(thread, run.state),
      subjectId: run.metadata.subjectId,
      tokenUsage: tokenUsageOf(run.state),
      validationFailures: run.state.validationFailures ?? [],
    };
  }
}
