import type { FailedSubject } from "./generate-affirmations.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** One or more subjects failed; the others finished, and each failed thread is saved in its checkpoints. */
export class GenerationFailedError extends Error {
  constructor(failures: readonly FailedSubject[], totalSubjects: number) {
    const descriptions = failures.map(({ subject, threadId }) =>
      threadId === undefined ? subject : `${subject} (see: thread ${threadId})`,
    );

    super(
      `Generation failed for ${failures.length} of ${totalSubjects} subjects: ${descriptions.join(", ")}. Each failed thread is saved with its failure; read it with "thread <thread id>".`,
    );
    this.name = "GenerationFailedError";
  }
}
