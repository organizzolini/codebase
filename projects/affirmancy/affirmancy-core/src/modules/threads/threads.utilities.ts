import { fenced } from "@codebase/inference";

import { describeGrammar } from "../prompt/prompt.utilities";
import { NO_TOKEN_USAGE } from "../research-graph/research-graph.constants";

import {
  modelCallSchema,
  threadMetadataSchema,
  threadStateSchema,
} from "./threads.constants";

import type { ThreadKind } from "../research-graph/research-graph.types";
import type {
  ThreadDocument,
  ThreadGrammar,
  ThreadModelCall,
  ThreadRow,
  ThreadState,
  ThreadView,
  ThreadViewStep,
} from "./threads.types";
import type {
  ThreadStep,
  ThreadSummary,
  TokenUsage,
} from "@codebase/inference";

// 🌎 Public Functions

/** The texts a thread wrote, titled by what its kind calls them. */
export function documentsOf(
  kind: ThreadKind,
  state: ThreadState,
): ThreadDocument[] {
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

/** The thread view as markdown: a header, then each section that has content. */
export function formatThreadView(view: ThreadView): string {
  const { documents, grammars, sources, steps, tokenUsage } = view;
  const failures = view.validationFailures.map((failure) => `- ${failure}`);

  return [
    ...formatHeader(view),
    ...(sources === undefined ? [] : section("Sources", fenced(sources))),
    ...documents.flatMap(({ text, title }) =>
      section(`Document: ${title}`, fenced(text)),
    ),
    ...(grammars.length === 0
      ? []
      : section(
          "Affirmations",
          grammars.map((grammar) => formatGrammar(grammar)).join("\n\n"),
        )),
    ...(failures.length === 0
      ? []
      : section("Validation failures", failures.join("\n"))),
    ...section(
      "Usage",
      `${tokenUsage.totalTokens} tokens (${tokenUsage.inputTokens} input, ${tokenUsage.outputTokens} output)`,
    ),
    ...(steps === undefined
      ? []
      : section(
          "Messages",
          steps.map((step) => formatStep(step)).join("\n\n"),
        )),
  ].join("\n\n");
}

/** Each grammar the thread started, with its outcome and the affirmations judged for it. */
export function grammarsOf(state: ThreadState): ThreadGrammar[] {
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
        name: describeGrammar(grammar).name,
        ...(outcome === undefined ? {} : { outcome }),
        reviews,
      });
    }
  }

  return grammars;
}

/** Reads a thread's metadata and state as an affirmancy thread; `undefined` for another application's thread. */
export function parseThread(thread: ThreadSummary):
  | undefined
  | {
      metadata: ReturnType<typeof threadMetadataSchema.parse>;
      state: ThreadState;
    } {
  const metadata = threadMetadataSchema.safeParse(thread.metadata);

  return metadata.success
    ? { metadata: metadata.data, state: threadStateSchema.parse(thread.values) }
    : undefined;
}

/** The parts of a thread view that exist only when the thread has them; the steps that made no model call are left out. */
export function threadViewExtrasOf(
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
export function tokenUsageOf(state: ThreadState): TokenUsage {
  return state.tokenUsage ?? NO_TOKEN_USAGE;
}

/** A thread as a row of `listThreads`. */
export function toThreadRow(thread: ThreadSummary): ThreadRow | undefined {
  const parsed = parseThread(thread);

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

// 🔏 Private Functions

/** One verdict as `ok` or the reason it failed. */
function describeVerdict(verdict: {
  reason: null | string;
  valid: boolean;
}): string {
  return verdict.valid ? "ok" : (verdict.reason ?? "rejected");
}

/** One grammar as a heading, then each affirmation with its verdicts. */
function formatGrammar(grammar: ThreadGrammar): string {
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
        `- ${review.passed ? "kept" : "rejected"} (attempt ${review.attempt}): ${review.text}\n  - grammar: ${describeVerdict(review.grammar)}\n  - subject: ${describeVerdict(review.subject)}`,
    ),
  ].join("\n\n");
}

/** The thread's identity, status and error, as bullets under its title. */
function formatHeader(view: ThreadView): string[] {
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
function formatModelCall(call: ThreadModelCall): string {
  return [
    `#### ${call.stage} (${call.tier}): ${call.usage.totalTokens} tokens (${call.usage.inputTokens} input, ${call.usage.outputTokens} output)`,
    ...call.messages.flatMap((message) => [
      `${message.role}:`,
      fenced(message.content),
    ]),
    "answer:",
    fenced(call.answer),
  ].join("\n\n");
}

/** A step as a heading naming its nodes, then its model calls. */
function formatStep({ modelCalls, nodes, step }: ThreadViewStep): string {
  return [
    `### Step ${step}${nodes.length === 0 ? "" : ` (${nodes.join(", ")})`}`,
    ...modelCalls.map((call) => formatModelCall(call)),
  ].join("\n\n");
}

/** A section: its heading, then its body. */
function section(title: string, body: string): string[] {
  return [`## ${title}`, body];
}
