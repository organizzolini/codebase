import { Injectable } from "@nestjs/common";

import { ThreadNotFoundError, ThreadService } from "@codebase/inference";

import { THREAD_APPLICATION } from "../research-graph/research-graph.constants";

import { MODEL_CALLS_CHANNEL } from "./threads.constants";
import {
  documentsOf,
  formatThreadView,
  grammarsOf,
  parseThread,
  threadViewExtrasOf,
  tokenUsageOf,
  toThreadRow,
} from "./threads.utilities";

import type {
  LoadedThread,
  ThreadListOptions,
  ThreadRenderOptions,
  ThreadRow,
  ThreadTableColumn,
  ThreadView,
  ThreadViewOptions,
} from "./threads.types";

/**
 * Lists the threads the graphs saved and reads one back as typed sections:
 * sources, documents, the affirmations judged per grammar, and usage.
 * Nothing about a thread is stored beside the application's checkpoints.
 */
@Injectable()
export class ThreadsService {
  // 🏗 Dependency Injection

  constructor(private readonly threads: ThreadService) {}

  // 🔐 Private Fields

  /** The thread table's columns, in order, each with its heading and cell. */
  private readonly tableColumns: readonly ThreadTableColumn[] = [
    { cell: (thread) => thread.threadId, heading: "THREAD ID", numeric: false },
    { cell: (thread) => thread.kind, heading: "KIND", numeric: false },
    {
      cell: (thread) => `${thread.subjectType}/${thread.subjectSlug}`,
      heading: "SUBJECT",
      numeric: false,
    },
    { cell: (thread) => thread.status, heading: "STATUS", numeric: false },
    {
      cell: (thread) => thread.startedAt.toISOString().replace(/\.\d+Z$/u, "Z"),
      heading: "STARTED",
      numeric: false,
    },
    {
      cell: (thread) => String(thread.stepCount),
      heading: "STEPS",
      numeric: true,
    },
    {
      cell: (thread) => String(thread.totalTokens),
      heading: "TOKENS",
      numeric: true,
    },
  ];

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The threads as aligned text lines: a heading row, then one row per thread. */
  private formatTable(threads: readonly ThreadRow[]): string[] {
    const columns = this.tableColumns.map((column) => ({
      ...column,
      width: Math.max(
        column.heading.length,
        ...threads.map((thread) => column.cell(thread).length),
      ),
    }));
    const formatRow = (
      cellOf: (column: (typeof columns)[number]) => string,
    ): string =>
      columns
        .map((column) =>
          column.numeric
            ? cellOf(column).padStart(column.width)
            : cellOf(column).padEnd(column.width),
        )
        .join("  ")
        .trimEnd();

    return [
      formatRow(({ heading }) => heading),
      ...threads.map((thread) => formatRow((column) => column.cell(thread))),
    ];
  }

  /** Reads one thread and parses it; throws `ThreadNotFoundError` when it is unknown or another application's. */
  private async loadThread(
    threadId: string,
    options: ThreadViewOptions,
  ): Promise<LoadedThread> {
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

    return { ...parsed, row, steps: whole?.steps, thread };
  }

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

  /** The matching threads as an aligned table, or a sentence saying none match. */
  async renderThreads(options: ThreadListOptions): Promise<string> {
    const threads = await this.listThreads(options);

    return threads.length === 0
      ? "No threads match."
      : this.formatTable(threads).join("\n");
  }

  /** One thread in full; throws `ThreadNotFoundError` when it is unknown or another application's. */
  async viewThread(
    threadId: string,
    options: ThreadViewOptions = {},
  ): Promise<ThreadView> {
    const { metadata, row, state, steps, thread } = await this.loadThread(
      threadId,
      options,
    );

    return {
      ...row,
      documents: documentsOf(metadata.kind, state),
      grammars: grammarsOf(state),
      ...threadViewExtrasOf(thread, state, steps),
      subjectId: metadata.subjectId,
      tokenUsage: tokenUsageOf(state),
      validationFailures: state.validationFailures ?? [],
    };
  }
}
