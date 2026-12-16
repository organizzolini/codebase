import {
  describeSubjectType,
  ThreadFailedError,
} from "@codebase/affirmancy-core";

import type { SelectedSubject } from "../input/input.types";
import type { FailedSubject } from "./generate-affirmations.types";
import type { AffirmationGraphRun } from "@codebase/affirmancy-core";

// 🌎 Public Functions

/** The subject as `<type>/<subject>`, with the thread id when the failure came from a started thread. */
export function describeFailedSubject(
  subject: SelectedSubject,
  error: unknown,
): FailedSubject {
  return {
    subject: `${subject.subjectType}/${subject.slug}`,
    ...(error instanceof ThreadFailedError ? { threadId: error.threadId } : {}),
  };
}

/** The optional parts of the summary line: each appears only when its count is not zero. */
export function describeResultCounts({
  exhaustedGrammars,
  knownRepeatCount,
  rewrittenCount,
}: ReturnType<typeof summarizeResult>): string {
  const exhausted =
    exhaustedGrammars === 0
      ? ""
      : `, ${exhaustedGrammars} ${exhaustedGrammars === 1 ? "grammar" : "grammars"} exhausted`;
  const rewritten =
    rewrittenCount === 0
      ? ""
      : `, ${rewrittenCount} rewritten for distinctness`;
  const repeats =
    knownRepeatCount === 0
      ? ""
      : `, ${knownRepeatCount} known ${knownRepeatCount === 1 ? "repeat" : "repeats"}`;

  return `${exhausted}${rewritten}${repeats}`;
}

/** How a subject is named in the output: the type and subject names, then the address a flag takes. */
export function describeSubject(subject: SelectedSubject): string {
  return `${describeSubjectType(subject.subjectType)} / ${subject.name} (${subject.subjectType}/${subject.slug})`;
}

/** What a thread kept and changed: kept affirmations, exhausted grammars, rewritten affirmations and known repeat groups. */
export function summarizeResult(result: AffirmationGraphRun): {
  readonly exhaustedGrammars: number;
  readonly keptAffirmations: number;
  readonly knownRepeatCount: number;
  readonly rewrittenCount: number;
} {
  return {
    exhaustedGrammars: result.outcomes.filter(({ exhausted }) => exhausted)
      .length,
    keptAffirmations: result.outcomes.reduce(
      (kept, { keptCount }) => kept + keptCount,
      0,
    ),
    knownRepeatCount: result.distinctness.knownRepeats.length,
    rewrittenCount: result.distinctness.rewrittenCount,
  };
}

// 🔏 Private Functions
