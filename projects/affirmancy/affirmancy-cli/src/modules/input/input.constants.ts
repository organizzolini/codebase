// 🔐 Private Constants

// 🔑 Public Constants

/** The slash that qualifies a subject slug with its type. */
export const SUBJECT_QUALIFIER = "/";

/** How many threads `threads` shows when no input gives a limit. */
export const DEFAULT_THREAD_LIMIT = 20;

/** The text `thread` prints when no input gives a format. */
export const DEFAULT_THREAD_FORMAT = "markdown";

/** The values a switch variable may hold to turn a flag on. */
export const SWITCH_ON_VALUES: readonly string[] = ["1", "true"];

/** The values a switch variable may hold to leave a flag off. */
export const SWITCH_OFF_VALUES: readonly string[] = ["0", "false"];

/** A command's input was wrong; the message names the flag and its variable. */
export class InputError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InputError";
  }
}
