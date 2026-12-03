import { Injectable } from "@nestjs/common";

import { ThreadNotFoundError, ThreadService } from "@codebase/inference";

import { THREAD_APPLICATION } from "../research-graph/research-graph.constants";

import { MODEL_CALLS_CHANNEL } from "./affirmancy-threads.constants";
import {
  documentsOf,
  formatThreadView,
  grammarsOf,
  parseThread,
  threadViewExtrasOf,
  tokenUsageOf,
  toThreadRow,
} from "./affirmancy-threads.utilities";

import type {
  ThreadListOptions,
  ThreadRenderOptions,
  ThreadRow,
  ThreadView,
  ThreadViewOptions,
} from "./affirmancy-threads.types";

/**
 * Lists the threads the graphs saved and reads one back as typed sections:
 * sources, documents, the affirmations judged per grammar, and usage.
 * Nothing about a thread is stored beside the application's checkpoints.
 */
@Injectable()
export class AffirmancyThreadsService {
  // 🏗 Dependency Injection

  constructor(private readonly threads: ThreadService) {}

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
    const threads = await this.threads.listThreads({
      limit,
      metadata: {
        application: THREAD_APPLICATION,
        ...(kind === undefined ? {} : { kind }),
        ...(subjectSlug === undefined ? {} : { subjectSlug }),
      },
    });

    return threads.flatMap((thread) => toThreadRow(thread) ?? []);
  }

  /** One thread written as JSON or as formatted markdown; throws `ThreadNotFoundError` like `viewThread`. */
  async renderThread(
    threadId: string,
    { format, ...options }: ThreadRenderOptions,
  ): Promise<string> {
    const view = await this.viewThread(threadId, options);

    return format === "json"
      ? JSON.stringify(view, undefined, 2)
      : formatThreadView(view);
  }

  /** One thread in full; throws `ThreadNotFoundError` when it is unknown or another application's. */
  async viewThread(
    threadId: string,
    options: ThreadViewOptions = {},
  ): Promise<ThreadView> {
    const whole =
      options.includeMessages === true
        ? await this.threads.getWholeThread(threadId, {
            messagesChannel: MODEL_CALLS_CHANNEL,
          })
        : undefined;
    const thread = whole ?? (await this.threads.getThread(threadId));
    const parsed = parseThread(thread);
    const row = toThreadRow(thread);

    if (parsed === undefined || row === undefined) {
      throw new ThreadNotFoundError(threadId);
    }

    return {
      ...row,
      documents: documentsOf(parsed.metadata.kind, parsed.state),
      grammars: grammarsOf(parsed.state),
      ...threadViewExtrasOf(thread, parsed.state, whole?.steps),
      subjectId: parsed.metadata.subjectId,
      tokenUsage: tokenUsageOf(parsed.state),
      validationFailures: parsed.state.validationFailures ?? [],
    };
  }
}
