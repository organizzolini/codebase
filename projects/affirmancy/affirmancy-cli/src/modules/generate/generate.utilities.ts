import { ThreadFailedError } from "@codebase/affirmancy-core";

import type { FailedSubject } from "./generate.types";
import type { AffirmationGraphRun } from "@codebase/affirmancy-core";
import type { Subject } from "@codebase/affirmancy-db";

/** The subject as `<category>/<subject>`, with the thread id when the failure came from a started thread. */
export function describeFailedSubject(
  subject: Subject,
  error: unknown,
): FailedSubject {
  return {
    subject: `${subject.category.slug}/${subject.slug}`,
    ...(error instanceof ThreadFailedError ? { threadId: error.threadId } : {}),
  };
}

/** How a subject is named in the output: the category and subject names, then the slugs a flag takes. */
export function describeSubject(subject: Subject): string {
  return `${subject.category.name} / ${subject.name} (${subject.category.slug}/${subject.slug})`;
}

/** What a thread kept and cost: the affirmations kept, the combinations that used every attempt, and the tokens. */
export function summarizeResult(result: AffirmationGraphRun): {
  readonly exhaustedCombinations: number;
  readonly keptAffirmations: number;
} {
  return {
    exhaustedCombinations: result.outcomes.filter(({ exhausted }) => exhausted)
      .length,
    keptAffirmations: result.outcomes.reduce(
      (kept, { keptCount }) => kept + keptCount,
      0,
    ),
  };
}
