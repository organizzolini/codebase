// ♟️ Constants

/** One level of indentation in the printed run. */
export const INDENT = "  ";

/** A run's thread id: the UUID the core gives it. */
export const THREAD_ID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu;

/** The argument is not a thread id, so no query was made. */
export class InvalidThreadIdError extends Error {
  constructor(value: string | undefined) {
    super(
      value === undefined
        ? "Give the thread id of a run: view-run <thread id> (list them with list-runs)"
        : `"${value}" is not a thread id; a thread id is a UUID such as the ones list-runs prints`,
    );
    this.name = "InvalidThreadIdError";
  }
}
