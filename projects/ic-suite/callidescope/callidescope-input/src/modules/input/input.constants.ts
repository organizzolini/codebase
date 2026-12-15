// 🔐 Private Constants

// 🔑 Public Constants

/**
 * Thrown when a command line cannot be turned into a run. One class covers every cause,
 * since each means: retype the flags.
 */
export class InputError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InputError";
  }
}

/** Refuses a prompt on a non-terminal, which exits 0 silently. */
export const missingInputError = (subject: string): InputError =>
  new InputError(
    `${subject} is required, and stdin is not a terminal so it cannot be asked for.`,
  );

/** Prompt dismissed without an answer, unlike a wrong answer. */
export const promptCancelledError = (subject: string): InputError =>
  new InputError(`${subject} was not answered.`);
