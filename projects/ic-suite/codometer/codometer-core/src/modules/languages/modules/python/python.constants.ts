import type { PythonResult } from "./python.types";

// 🔐 Private Constants

// 🔑 Public Constants

export const EMPTY_PYTHON_RESULT: PythonResult = {
  classes: 0,
  commentLines: 0,
  comments: 0,
  commentTokens: [],
  constants: 0,
  decorators: 0,
  docstringLines: 0,
  docstrings: 0,
  files: 0,
  functions: 0,
  imports: 0,
  lines: 0,
  protocols: 0,
};

/** The most characters of a failed command's output a message repeats. */
export const MAXIMUM_REASON_LENGTH = 500;

/** Room for the comments of a very large project, against Node's 1 MB. */
export const MAXIMUM_RESULT_BYTES = 64 * 1024 * 1024;

/** Runs the named script, importing nothing from the working directory. */
export const PYTHON_PROGRAM =
  "import os, sys; sys.path[:] = filter(None, sys.path); script = os.environ['CODOMETER_PYTHON_SCRIPT']; exec(compile(open(script, 'rb').read(), script, 'exec'))";

/** Names the script, whose path a shell could expand. */
export const PYTHON_SCRIPT_VARIABLE = "CODOMETER_PYTHON_SCRIPT";

/** A shell's exits for a command it cannot run or find. */
export const NOT_STARTED_STATUSES: ReadonlySet<null | number> = new Set([
  126, 127,
]);

// 🚨 Errors

/** Raised when Python files could not be measured, which counting none would hide. */
export class PythonAnalysisError extends Error {
  constructor(command: string, reason: string, isStarted: boolean) {
    const advice = isStarted
      ? ""
      : " Install Python 3, or set `python: { command }` in the codometer configuration to the command that starts it, such as `uv run python`.";

    super(`could not measure Python with \`${command}\`: ${reason}.${advice}`);
    this.name = "PythonAnalysisError";
  }
}
