// ♟️ Constants

/** One or more subjects failed; the others finished, and each failure is stored on its run. */
export class GenerationFailedError extends Error {
  constructor(failedSubjects: readonly string[], totalSubjects: number) {
    super(
      `Generation failed for ${failedSubjects.length} of ${totalSubjects} subjects: ${failedSubjects.join(", ")}. Each failed run is stored with its failure message (generation_runs where status is 'failed').`,
    );
    this.name = "GenerationFailedError";
  }
}
