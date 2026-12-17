import { InputError } from "@callidescope/interface";

// 🔐 Private Constants

// 🔑 Public Constants

/** Refuses a prompt on a non-terminal, which exits 0 silently. */
export const missingInputError = (subject: string): InputError =>
  new InputError(
    `${subject} is required, and stdin is not a terminal so it cannot be asked for.`,
  );

/** Prompt dismissed without an answer, unlike a wrong answer. */
export const promptCancelledError = (subject: string): InputError =>
  new InputError(`${subject} was not answered.`);
