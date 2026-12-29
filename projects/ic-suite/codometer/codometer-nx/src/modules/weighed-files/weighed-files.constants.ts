// 🔐 Private Constants

// 🔑 Public Constants

/** Characters that make a path segment a glob. */
export const GLOB_CHARACTERS = /[!()*+?@[\]{}]/u;

// 🚨 Errors

/** Raised when a task weighs files that nothing it waits for writes, so they may be old. */
export class InputNotBuiltError extends Error {
  constructor(input: string, file: string) {
    super(
      `The "${input}" input weighs ${file}, which no target this one waits for writes, so its size may be old. Name the target that builds it in \`buildTargetName\`, an option of @codometer/nx, and the files it writes in that target's \`outputs\`. To weigh whatever is there, uncached, set \`buildTargetName: false\`.`,
    );
    this.name = "InputNotBuiltError";
  }
}
