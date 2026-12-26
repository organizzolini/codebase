// 🔐 Private Constants

// 🔑 Public Constants

/** The age past which a temporary folder is left behind. */
export const LEFTOVER_AGE_MILLISECONDS = 24 * 60 * 60 * 1000;

/** Either platform's, which no folder prefix may hold. */
export const PATH_SEPARATOR = /[/\\]/;

/** The characters `mkdtemp` adds after a prefix. */
export const SCRATCH_SUFFIX_LENGTH = 6;

// 🚨 Errors

/** Raised when a prefix cannot name a folder of the temporary directory. */
export class InvalidPrefixError extends Error {
  constructor(prefix: string) {
    super(
      `"${prefix}" cannot name a temporary folder: a prefix is not empty and holds no path separator.`,
    );
    this.name = "InvalidPrefixError";
  }
}
