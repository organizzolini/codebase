import { THREAD_VIEW_FORMATS } from "@codebase/affirmancy-core";

// ♟️ Constants

/** A thread id: the UUID the core gives each thread. */
export const THREAD_ID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu;

/** `--format` names a text `thread` cannot write. */
export class InvalidThreadFormatError extends Error {
  constructor(value: string) {
    super(
      `--format must be one of ${THREAD_VIEW_FORMATS.join(", ")}, not "${value}"`,
    );
    this.name = "InvalidThreadFormatError";
  }
}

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
