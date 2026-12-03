import { describeGrammar } from "../prompt/prompt.utilities";
import { NO_TOKEN_USAGE } from "../research-graph/research-graph.constants";

import {
  modelCallSchema,
  threadMetadataSchema,
  threadStateSchema,
} from "./affirmancy-threads.constants";

import type { ThreadKind } from "../research-graph/research-graph.types";
import type {
  ThreadDocument,
  ThreadGrammar,
  ThreadRow,
  ThreadState,
  ThreadView,
} from "./affirmancy-threads.types";
import type {
  ThreadDetails,
  ThreadSummary,
  TokenUsage,
} from "@codebase/inference";

// 🌎 Utilities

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
      : [
          [
            kind === "semantic" ? "Semantic document" : "Reference document",
            state.document,
          ],
        ];

  return titles.flatMap(([title, text]) =>
    text === undefined ? [] : [{ text, title }],
  );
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

/** The parts of a thread view that exist only when the thread has them. */
export function threadViewExtrasOf(
  thread: ThreadDetails,
  state: ThreadState,
): Partial<Pick<ThreadView, "errorMessage" | "sources" | "steps">> {
  return {
    ...(thread.errorMessage === undefined
      ? {}
      : { errorMessage: thread.errorMessage }),
    ...(state.sources === undefined ? {} : { sources: state.sources }),
    ...(thread.steps === undefined
      ? {}
      : {
          steps: thread.steps.map(({ messages, step }) => ({
            modelCalls: messages.map((message) =>
              modelCallSchema.parse(message),
            ),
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
