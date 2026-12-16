// 🔐 Private Constants

// 🔑 Public Constants

// 🚨 Errors

/**
 * Raised when `--check`, `--write` and the destination flags cannot be read together.
 *
 * Carries every reason rather than the first, so one run names every flag to fix.
 */
export class CommandLineRejectedError extends Error {
  constructor(reasons: readonly string[]) {
    super(reasons.join(" "));
    this.name = "CommandLineRejectedError";
    this.reasons = reasons;
  }

  public readonly reasons: readonly string[];
}

/**
 * Raised when a declared `entryPoints.addresses` entry names no callable, or more than one.
 *
 * Fatal to the whole run: a root dropped without a word would silently lower a measured depth.
 *
 * Takes finished sentences rather than addresses; `RunService` writes them.
 */
export class UnresolvedEntryPointAddressError extends Error {
  constructor(descriptions: readonly string[]) {
    super(UnresolvedEntryPointAddressError.joinDescriptions(descriptions));
    this.name = "UnresolvedEntryPointAddressError";
  }

  /**
   * Joins one sentence per unresolved address into one refusal, numbered so each
   * problem is distinct. A lone problem stays unnumbered.
   */
  private static joinDescriptions(descriptions: readonly string[]): string {
    const [only] = descriptions;

    if (only !== undefined && descriptions.length === 1) {
      return only;
    }

    const numbered = descriptions
      .map((description, index) => `(${String(index + 1)}) ${description}`)
      .join(" ");

    return `${String(descriptions.length)} declared entry points did not resolve. ${numbered}`;
  }
}
