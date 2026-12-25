// 🔐 Private Constants

// 🔑 Public Constants

/** Names the temporary folders that hold the request and output files. */
export const SIDE_FILES_PREFIX = "codometer-sides-";

/** The side script, by the name this package exports. */
export const SIDE_SCRIPT = "@codometer/core/side";

// 🚨 Errors

/** Raised when a side's process ended well and left no output that can be read. */
export class SideOutputError extends Error {
  constructor(side: string, cause: unknown) {
    super(
      `The ${side} side wrote no report that can be read: ${String(cause)}`,
      { cause },
    );
    this.name = "SideOutputError";
  }
}
