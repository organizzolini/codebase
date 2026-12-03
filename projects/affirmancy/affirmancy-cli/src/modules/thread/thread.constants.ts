// ♟️ Constants

/** One level of indentation in the printed thread. */
export const INDENT = "  ";

/** A thread id: the UUID the core gives each thread. */
export const THREAD_ID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu;

/** The argument is not a thread id, so no query was made. */
export class InvalidThreadIdError extends Error {
  constructor(value: string | undefined) {
    super(
      value === undefined
        ? "Give the id of a thread: thread <thread id> (list them with the threads command)"
        : `"${value}" is not a thread id; a thread id is a UUID such as the ones the threads command prints`,
    );
    this.name = "InvalidThreadIdError";
  }
}
