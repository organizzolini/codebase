// 🔐 Private Constants

// 🔑 Public Constants

/** Advice for an address matching nothing, typed or declared. */
export const ADDRESS_NOT_FOUND_ADVICE =
  "Check the file path and the qualified name callidescope prints for it in a stack.";

// 🚨 Errors

/**
 * Raised when an address cannot be acted on: it names nothing, more than one
 * declaration, or a callable that was not traced.
 *
 * All or nothing, so it names every address that failed and no partial report is printed.
 */
export class AddressProblemsError extends Error {
  constructor(problems: readonly string[]) {
    super(problems.join("\n"));
    this.name = "AddressProblemsError";
    this.problems = problems;
  }

  public readonly problems: readonly string[];
}
