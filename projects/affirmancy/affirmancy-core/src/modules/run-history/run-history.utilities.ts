import { describeGrammar } from "../prompt/prompt.utilities";
import { NO_TOKEN_USAGE } from "../research-graph/research-graph.constants";

import {
  modelCallSchema,
  runMetadataSchema,
  runStateSchema,
} from "./run-history.constants";

import type { RunKind } from "../research-graph/research-graph.types";
import type {
  RunCombination,
  RunDocument,
  RunRow,
  RunState,
  RunView,
} from "./run-history.types";
import type {
  ThreadDetails,
  ThreadSummary,
  TokenUsage,
} from "@codebase/inference";

// 🌎 Utilities

/** Each combination the run started, with its outcome and the affirmations judged for it. */
export function combinationsOf(state: RunState): RunCombination[] {
  const combinations: RunCombination[] = [];

  for (const combination of state.combinations ?? []) {
    const outcome = state.outcomes?.find(
      ({ combinationId }) => combinationId === combination.id,
    );
    const reviews = (state.reviews ?? []).filter(
      ({ combinationId }) => combinationId === combination.id,
    );

    if (outcome !== undefined || reviews.length > 0) {
      combinations.push({
        combinationId: combination.id,
        name: describeGrammar(combination).name,
        ...(outcome === undefined ? {} : { outcome }),
        reviews,
      });
    }
  }

  return combinations;
}

/** The texts a run wrote, titled by what the kind of run calls them. */
export function documentsOf(kind: RunKind, state: RunState): RunDocument[] {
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

/** Reads a thread's metadata and state as an affirmancy run; `undefined` for another application's thread. */
export function parseRun(
  thread: ThreadSummary,
):
  | undefined
  | { metadata: ReturnType<typeof runMetadataSchema.parse>; state: RunState } {
  const metadata = runMetadataSchema.safeParse(thread.metadata);

  return metadata.success
    ? { metadata: metadata.data, state: runStateSchema.parse(thread.values) }
    : undefined;
}

/** The parts of a run view that exist only when the run has them. */
export function runViewExtrasOf(
  thread: ThreadDetails,
  state: RunState,
): Partial<Pick<RunView, "errorMessage" | "sources" | "steps">> {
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

/** The run's token usage, zero before its first call. */
export function tokenUsageOf(state: RunState): TokenUsage {
  return state.tokenUsage ?? NO_TOKEN_USAGE;
}

/** A thread as a row of `listRuns`. */
export function toRunRow(thread: ThreadSummary): RunRow | undefined {
  const run = parseRun(thread);

  return run === undefined
    ? undefined
    : {
        categorySlug: run.metadata.categorySlug,
        kind: run.metadata.kind,
        startedAt: thread.startedAt,
        status: thread.status,
        stepCount: thread.stepCount,
        subjectSlug: run.metadata.subjectSlug,
        threadId: thread.threadId,
        totalTokens: (run.state.tokenUsage ?? NO_TOKEN_USAGE).totalTokens,
      };
}
