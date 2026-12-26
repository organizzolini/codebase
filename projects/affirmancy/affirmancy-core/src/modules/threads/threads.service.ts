import { Injectable } from "@nestjs/common";

import { ThreadNotFoundError, ThreadService } from "@codebase/inference";

import { PromptService } from "../prompt/prompt.service";
import {
  NO_TOKEN_USAGE,
  THREAD_APPLICATION,
} from "../research-graph/research-graph.constants";

import {
  MODEL_CALLS_CHANNEL,
  modelCallSchema,
  threadMetadataSchema,
  threadStateSchema,
} from "./threads.constants";

import type { ThreadKind } from "../research-graph/research-graph.types";
import type {
  LoadedThread,
  ThreadDocument,
  ThreadGrammar,
  ThreadListOptions,
  ThreadModelCall,
  ThreadRenderOptions,
  ThreadRow,
  ThreadState,
  ThreadTableColumn,
  ThreadView,
  ThreadViewOptions,
  ThreadViewStep,
} from "./threads.types";
import type {
  ThreadStep,
  ThreadSummary,
  TokenUsage,
} from "@codebase/inference";

/**
 * Lists the threads the graphs saved and reads one back as typed sections:
 * sources, documents, the affirmations judged per grammar, and usage.
 * Nothing about a thread is stored beside the application's checkpoints.
 */
@Injectable()
export class ThreadsService {
  // 🏗 Dependency Injection

  constructor(
    private readonly threads: ThreadService,
    private readonly promptService: PromptService,
  ) {}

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

  /** One verdict as `ok` or the reason it failed. */
  private describeVerdict(verdict: {
    reason: null | string;
    valid: boolean;
  }): string {
    return verdict.valid ? "ok" : (verdict.reason ?? "rejected");
  }

  /** The texts a thread wrote, titled by what its kind calls them. */
  private documentsOf(kind: ThreadKind, state: ThreadState): ThreadDocument[] {
    const titles: [string, string | undefined][] =
      kind === "affirmations"
        ? [
            ["Source analysis", state.sourceAnalysis],
            ["Reference document", state.document],
            ["Document analysis", state.documentAnalysis],
          ]
        : [["Reference document", state.document]];

    return titles.flatMap(([title, text]) =>
      text === undefined ? [] : [{ text, title }],
    );
  }

  /** One grammar as a heading, then each affirmation with its verdicts. */
  private formatGrammar(grammar: ThreadGrammar): string {
    const { outcome } = grammar;
    const summary =
      outcome === undefined
        ? "not finished"
        : `${outcome.keptCount} kept, ${outcome.rejectedCount} rejected, ${outcome.attempts} ${outcome.attempts === 1 ? "attempt" : "attempts"}${outcome.exhausted ? ", exhausted" : ""}`;

    return [
      `### ${grammar.name} (${grammar.grammarId})`,
      summary,
      ...grammar.reviews.map(
        (review) =>
          `- ${review.passed ? "kept" : "rejected"} (attempt ${review.attempt}): ${review.text}\n  - grammar: ${this.describeVerdict(review.grammar)}\n  - subject: ${this.describeVerdict(review.subject)}`,
      ),
    ].join("\n\n");
  }

  /** The thread's identity, status and error, as bullets under its title. */
  private formatHeader(view: ThreadView): string[] {
    return [
      `# Thread ${view.threadId}`,
      [
        `- **Kind:** ${view.kind}`,
        `- **Subject:** ${view.subjectType}/${view.subjectSlug} (${view.subjectId})`,
        `- **Status:** ${view.status}`,
        `- **Started:** ${view.startedAt.toISOString()}`,
        `- **Steps:** ${view.stepCount}`,
        ...(view.errorMessage === undefined
          ? []
          : [`- **Error:** ${view.errorMessage}`]),
      ].join("\n"),
    ];
  }

  /** One model call: where it ran, what it cost, what was asked and answered. */
  private formatModelCall(call: ThreadModelCall): string {
    return [
      `#### ${call.stage} (${call.tier}): ${call.usage.totalTokens} tokens (${call.usage.inputTokens} input, ${call.usage.outputTokens} output)`,
      ...call.messages.flatMap((message) => [
        `${message.role}:`,
        this.threads.fenced(message.content),
      ]),
      "answer:",
      this.threads.fenced(call.answer),
    ].join("\n\n");
  }

  /** A step as a heading naming its nodes, then its model calls. */
  private formatStep({ modelCalls, nodes, step }: ThreadViewStep): string {
    return [
      `### Step ${step}${nodes.length === 0 ? "" : ` (${nodes.join(", ")})`}`,
      ...modelCalls.map((call) => this.formatModelCall(call)),
    ].join("\n\n");
  }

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

  /** The thread view as markdown: a header, then each section that has content. */
  private formatThreadView(view: ThreadView): string {
    const { documents, grammars, sources, steps, tokenUsage } = view;
    const failures = view.validationFailures.map((failure) => `- ${failure}`);

    return [
      ...this.formatHeader(view),
      ...(sources === undefined
        ? []
        : this.section("Sources", this.threads.fenced(sources))),
      ...documents.flatMap(({ text, title }) =>
        this.section(`Document: ${title}`, this.threads.fenced(text)),
      ),
      ...(grammars.length === 0
        ? []
        : this.section(
            "Affirmations",
            grammars.map((grammar) => this.formatGrammar(grammar)).join("\n\n"),
          )),
      ...(failures.length === 0
        ? []
        : this.section("Validation failures", failures.join("\n"))),
      ...this.section(
        "Usage",
        `${tokenUsage.totalTokens} tokens (${tokenUsage.inputTokens} input, ${tokenUsage.outputTokens} output)`,
      ),
      ...(steps === undefined
        ? []
        : this.section(
            "Messages",
            steps.map((step) => this.formatStep(step)).join("\n\n"),
          )),
    ].join("\n\n");
  }

  /** Each grammar the thread started, with its outcome and the affirmations judged for it. */
  private grammarsOf(state: ThreadState): ThreadGrammar[] {
    const grammars: ThreadGrammar[] = [];

    for (const grammar of state.grammars ?? []) {
      const outcome = state.outcomes?.find(
        ({ grammarId }) => grammarId === grammar.id,
      );
      const reviews = (state.reviews ?? []).filter(
        ({ grammarId }) => grammarId === grammar.id,
      );

      if (outcome !== undefined || reviews.length > 0) {
        grammars.push({
          grammarId: grammar.id,
          name: this.promptService.describeGrammar(grammar).name,
          ...(outcome === undefined ? {} : { outcome }),
          reviews,
        });
      }
    }

    return grammars;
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
    const parsed = this.parseThread(thread);
    const row = this.toThreadRow(thread);

    if (parsed === undefined || row === undefined) {
      throw new ThreadNotFoundError(threadId);
    }

    return { ...parsed, row, steps: whole?.steps, thread };
  }

  /** Reads a thread's metadata and state as an affirmancy thread; `undefined` for another application's thread. */
  private parseThread(thread: ThreadSummary):
    | undefined
    | {
        metadata: ReturnType<typeof threadMetadataSchema.parse>;
        state: ThreadState;
      } {
    const metadata = threadMetadataSchema.safeParse(thread.metadata);

    return metadata.success
      ? {
          metadata: metadata.data,
          state: threadStateSchema.parse(thread.values),
        }
      : undefined;
  }

  /** A section: its heading, then its body. */
  private section(title: string, body: string): string[] {
    return [`## ${title}`, body];
  }

  /** The parts of a thread view that exist only when the thread has them; the steps that made no model call are left out. */
  private threadViewExtrasOf(
    thread: ThreadSummary,
    state: ThreadState,
    steps?: readonly ThreadStep[],
  ): Partial<Pick<ThreadView, "errorMessage" | "sources" | "steps">> {
    return {
      ...(thread.errorMessage === undefined
        ? {}
        : { errorMessage: thread.errorMessage }),
      ...(state.sources === undefined ? {} : { sources: state.sources }),
      ...(steps === undefined
        ? {}
        : {
            steps: steps
              .filter(({ messages }) => messages.length > 0)
              .map(({ messages, nodes, step }) => ({
                modelCalls: messages.map((message) =>
                  modelCallSchema.parse(message),
                ),
                nodes,
                step,
              })),
          }),
    };
  }

  /** The thread's token usage, zero before its first call. */
  private tokenUsageOf(state: ThreadState): TokenUsage {
    return state.tokenUsage ?? NO_TOKEN_USAGE;
  }

  /** A thread as a row of `listThreads`. */
  private toThreadRow(thread: ThreadSummary): ThreadRow | undefined {
    const parsed = this.parseThread(thread);

    return parsed === undefined
      ? undefined
      : {
          kind: parsed.metadata.kind,
          startedAt: thread.startedAt,
          status: thread.status,
          stepCount: thread.stepCount,
          subjectSlug: parsed.metadata.subjectSlug,
          subjectType: parsed.metadata.subjectType,
          threadId: thread.threadId,
          totalTokens: (parsed.state.tokenUsage ?? NO_TOKEN_USAGE).totalTokens,
        };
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

    return threads.flatMap((thread) => this.toThreadRow(thread) ?? []);
  }

  /** One thread written as JSON or as formatted markdown; throws `ThreadNotFoundError` like `viewThread`. */
  async renderThread(
    threadId: string,
    { format, ...options }: ThreadRenderOptions,
  ): Promise<string> {
    const view = await this.viewThread(threadId, options);

    return format === "json"
      ? JSON.stringify(view, undefined, 2)
      : this.formatThreadView(view);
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
      documents: this.documentsOf(metadata.kind, state),
      grammars: this.grammarsOf(state),
      ...this.threadViewExtrasOf(thread, state, steps),
      subjectId: metadata.subjectId,
      tokenUsage: this.tokenUsageOf(state),
      validationFailures: state.validationFailures ?? [],
    };
  }
}
