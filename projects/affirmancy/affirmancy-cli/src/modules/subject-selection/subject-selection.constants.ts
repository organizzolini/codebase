// ♟️ Constants

/** The slash that qualifies a subject slug with its category. */
export const SUBJECT_QUALIFIER = "/";

/** A command's subject flags were wrong; the message says how. */
export class SubjectSelectionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SubjectSelectionError";
  }
}
