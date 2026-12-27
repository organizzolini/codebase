// 🔐 Private Constants

// 🔑 Public Constants

/** Extension a program's root files carry when they are declaration-only. */
export const DECLARATION_FILE_EXTENSION = ".d.ts";

// 🚨 Errors

/**
 * Raised when a project's tsconfig cannot be parsed.
 *
 * Parsing failures are fatal rather than skipped: a project silently dropped
 * from the export makes `codependix measure --check` unable to tell a genuinely empty
 * import graph from one it never actually built.
 */
export class TypescriptProjectConfigurationError extends Error {
  constructor(args: { configurationPath: string; messages: string[] }) {
    super(
      `Could not read ${args.configurationPath}: ${args.messages.join("; ")}`,
    );
    this.name = "TypescriptProjectConfigurationError";
  }
}
