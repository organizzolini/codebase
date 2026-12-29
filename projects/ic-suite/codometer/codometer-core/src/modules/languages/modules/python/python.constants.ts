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

// 🚨 Errors

/** Raised when Python files could not be measured, which counting none would hide. */
export class PythonAnalysisError extends Error {
  constructor(command: string, reason: string) {
    super(
      `could not measure Python with \`${command}\`: ${reason}. Install Python 3, or set \`python: { command }\` in the codometer configuration to the command that starts it, such as \`uv run python\`.`,
    );
    this.name = "PythonAnalysisError";
  }
}
