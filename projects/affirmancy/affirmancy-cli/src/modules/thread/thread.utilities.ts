import { formatStartedAt } from "./modules/threads/threads.utilities";
import { INDENT } from "./thread.constants";

import type {
  ThreadGrammar,
  ThreadModelCall,
  ThreadView,
  ThreadViewStep,
} from "@codebase/affirmancy-core";

/** The thread as readable text lines: header, then each section that has content. */
export function formatThreadView(view: ThreadView): string[] {
  const { documents, grammars, sources, steps, tokenUsage } = view;

  return [
    ...formatHeader(view),
    ...(sources === undefined ? [] : section("Sources", indent(sources))),
    ...documents.flatMap(({ text, title }) =>
      section(`Document: ${title}`, indent(text)),
    ),
    ...(grammars.length === 0
      ? []
      : section(
          "Affirmations",
          grammars.flatMap((grammar) => formatGrammar(grammar)),
        )),
    ...(view.validationFailures.length === 0
      ? []
      : section(
          "Validation failures",
          view.validationFailures.flatMap((failure) => indent(failure)),
        )),
    ...section("Usage", [
      `${INDENT}${tokenUsage.totalTokens} tokens (${tokenUsage.inputTokens} input, ${tokenUsage.outputTokens} output)`,
    ]),
    ...(steps === undefined ? [] : section("Messages", formatSteps(steps))),
  ];
}

/** One verdict as `ok` or the reason it failed. */
function describeVerdict(verdict: {
  reason: null | string;
  valid: boolean;
}): string {
  return verdict.valid ? "ok" : (verdict.reason ?? "rejected");
}

/** One grammar: how it ended, then each affirmation with its verdicts. */
function formatGrammar(grammar: ThreadGrammar): string[] {
  const { outcome } = grammar;
  const summary =
    outcome === undefined
      ? "not finished"
      : `${outcome.keptCount} kept, ${outcome.rejectedCount} rejected, ${outcome.attempts} ${outcome.attempts === 1 ? "attempt" : "attempts"}${outcome.exhausted ? ", exhausted" : ""}`;

  return [
    `${INDENT}${grammar.name} (${grammar.grammarId}): ${summary}`,
    ...grammar.reviews.flatMap((review) => [
      `${INDENT.repeat(2)}${review.passed ? "kept" : "rejected"} (attempt ${review.attempt}): ${review.text}`,
      `${INDENT.repeat(3)}grammar: ${describeVerdict(review.grammar)}; subject: ${describeVerdict(review.subject)}`,
    ]),
  ];
}

/** The thread's identity, status and error, as label and value lines. */
function formatHeader(view: ThreadView): string[] {
  const rows: [string, string][] = [
    ["Kind", view.kind],
    ["Subject", `${view.subjectType}/${view.subjectSlug} (${view.subjectId})`],
    ["Status", view.status],
    ["Started", formatStartedAt(view.startedAt)],
    ["Steps", String(view.stepCount)],
    ...(view.errorMessage === undefined
      ? []
      : [["Error", view.errorMessage] as [string, string]]),
  ];
  const width = Math.max(...rows.map(([label]) => label.length));

  return [
    `Thread ${view.threadId}`,
    ...rows.map(
      ([label, value]) => `${INDENT}${label.padEnd(width)}  ${value}`,
    ),
    "",
  ];
}

/** One model call: where it ran, what it cost, what was asked and answered. */
function formatModelCall(call: ThreadModelCall): string[] {
  return [
    `${INDENT.repeat(2)}${call.stage} (${call.tier}): ${call.usage.totalTokens} tokens (${call.usage.inputTokens} input, ${call.usage.outputTokens} output)`,
    ...call.messages.flatMap((message) => [
      `${INDENT.repeat(3)}${message.role}:`,
      ...indent(message.content, 4),
    ]),
    `${INDENT.repeat(3)}answer:`,
    ...indent(call.answer, 4),
  ];
}

/** The model calls of each step, in step order. */
function formatSteps(steps: readonly ThreadViewStep[]): string[] {
  return steps.flatMap(({ modelCalls, step }) => [
    `${INDENT}Step ${step}`,
    ...modelCalls.flatMap((call) => formatModelCall(call)),
  ]);
}

/** Every line of the text moved right by the indent. */
function indent(text: string, depth = 1): string[] {
  return text
    .split("\n")
    .map((line) => (line === "" ? "" : `${INDENT.repeat(depth)}${line}`));
}

/** A section: its title, its lines, then a blank line. */
function section(title: string, lines: readonly string[]): string[] {
  return [title, ...lines, ""];
}
