import type { NotBuiltFile } from "./weighed-files.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** Characters that make a path segment a glob. */
export const GLOB_CHARACTERS = /[!()*+?@[\]{}]/u;

// 🚨 Errors

/** Raised when a task measures files that nothing it waits for writes, so they may be old. */
export class InputNotBuiltError extends Error {
  constructor(input: string, { file, problem }: NotBuiltFile) {
    const reason =
      problem === undefined
        ? "so what it holds may be old"
        : `and git could not say whether it is source: ${problem}. If it is, measure it in a git repository. If not, it may be old`;

    super(
      `The "${input}" input measures ${file}, which no target this one waits for writes, ${reason}. If a target builds it, name that target in \`buildTargetName\`, an option of @codometer/nx, and the files it writes in that target's \`outputs\`. If the input should not hold it, as with an installed package, narrow the input's \`include\` or add an \`exclude\`. To measure whatever is there, uncached, set \`buildTargetName: false\`.`,
    );
    this.name = "InputNotBuiltError";
  }
}
