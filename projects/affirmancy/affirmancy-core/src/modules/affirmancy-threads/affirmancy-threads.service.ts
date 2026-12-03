import { Injectable } from "@nestjs/common";

import { ThreadHistoryService, ThreadNotFoundError } from "@codebase/inference";

import { THREAD_APPLICATION } from "../research-graph/research-graph.constants";

import { MODEL_CALLS_CHANNEL } from "./affirmancy-threads.constants";
import {
  combinationsOf,
  documentsOf,
  parseThread,
  threadViewExtrasOf,
  tokenUsageOf,
  toThreadRow,
} from "./affirmancy-threads.utilities";

import type {
  ThreadListOptions,
  ThreadRow,
  ThreadView,
  ThreadViewOptions,
} from "./affirmancy-threads.types";

/**
 * Lists the threads the graphs saved and reads one back as typed sections:
 * sources, documents, the affirmations judged per combination, and usage.
 * Nothing about a thread is stored beside the application's checkpoints.
 */
@Injectable()
export class AffirmancyThreadsService {
  // 🏗 Dependency Injection

  constructor(private readonly threadHistory: ThreadHistoryService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** The threads matching the filters, newest first. */
  async listThreads({
    kind,
    limit,
    subjectSlug,
  }: ThreadListOptions): Promise<ThreadRow[]> {
    const threads = await this.threadHistory.listThreads({
      limit,
      metadata: {
        application: THREAD_APPLICATION,
        ...(kind === undefined ? {} : { kind }),
        ...(subjectSlug === undefined ? {} : { subjectSlug }),
      },
    });

    return threads.flatMap((thread) => toThreadRow(thread) ?? []);
  }

  /** One thread in full; throws `ThreadNotFoundError` when it is unknown or another application's. */
  async viewThread(
    threadId: string,
    options: ThreadViewOptions = {},
  ): Promise<ThreadView> {
    const thread = await this.threadHistory.readThread(
      threadId,
      options.includeMessages === true
        ? { messagesChannel: MODEL_CALLS_CHANNEL }
        : {},
    );
    const parsed = parseThread(thread);
    const row = toThreadRow(thread);

    if (parsed === undefined || row === undefined) {
      throw new ThreadNotFoundError(threadId);
    }

    return {
      ...row,
      combinations: combinationsOf(parsed.state),
      documents: documentsOf(parsed.metadata.kind, parsed.state),
      ...threadViewExtrasOf(thread, parsed.state),
      subjectId: parsed.metadata.subjectId,
      tokenUsage: tokenUsageOf(parsed.state),
      validationFailures: parsed.state.validationFailures ?? [],
    };
  }
}
