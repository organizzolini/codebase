import type { FailedSubject } from "./generate.types";

// ♟️ Constants

/** One or more subjects failed; the others finished, and each failed run is saved in its checkpoints. */
export class GenerationFailedError extends Error {
  constructor(failures: readonly FailedSubject[], totalSubjects: number) {
    const descriptions = failures.map(({ subject, threadId }) =>
      threadId === undefined
        ? subject
        : `${subject} (see: view-run ${threadId})`,
    );

    super(
      `Generation failed for ${failures.length} of ${totalSubjects} subjects: ${descriptions.join(", ")}. Each failed run is saved with its failure; read it with "view-run <thread id>".`,
    );
    this.name = "GenerationFailedError";
  }
}
