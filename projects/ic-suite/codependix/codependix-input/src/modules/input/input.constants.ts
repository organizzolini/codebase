import { InputError } from "@codependix/interface";

// 🔐 Private Constants

// 🔑 Public Constants

/** Required value needing a terminal; `prompts` would silently exit 0. */
export const missingInputError = (subject: string): InputError =>
  new InputError(
    `${subject} is required, and stdin is not a terminal so it cannot be asked for.`,
  );

/** Dismissed prompt; escape is ordinary, not a crash. */
export const promptCancelledError = (subject: string): InputError =>
  new InputError(`${subject} was not chosen.`);
