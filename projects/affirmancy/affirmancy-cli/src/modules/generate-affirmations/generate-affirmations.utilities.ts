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

/** How a subject is named in the output: the type and subject names, then the address a flag takes. */
export function describeSubject(subject: SelectedSubject): string {
  return `${describeSubjectType(subject.subjectType)} / ${subject.name} (${subject.subjectType}/${subject.slug})`;
}

/** What a thread kept and cost: the affirmations kept, the grammars that used every attempt, and the tokens. */
export function summarizeResult(result: AffirmationGraphRun): {
  readonly exhaustedGrammars: number;
  readonly keptAffirmations: number;
} {
  return {
    exhaustedGrammars: result.outcomes.filter(({ exhausted }) => exhausted)
      .length,
    keptAffirmations: result.outcomes.reduce(
      (kept, { keptCount }) => kept + keptCount,
      0,
    ),
  };
}

// 🔏 Private Functions
