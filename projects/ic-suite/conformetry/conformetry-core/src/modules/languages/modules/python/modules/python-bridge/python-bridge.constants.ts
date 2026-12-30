// 🔐 Private Constants

// 🔑 Public Constants

/** Weight for a bridge finding that declares none. */
export const DEFAULT_BRIDGE_WEIGHT = 1;

/** The most characters of a failed command's output a message repeats. */
export const MAXIMUM_REASON_LENGTH = 500;

/** The most bytes a check may print; Node allows a megabyte. */
export const MAXIMUM_RESULT_BYTES = 64 * 1024 * 1024;

/** How a shell exits for a command it cannot run or find. */
export const NOT_STARTED_STATUSES: ReadonlySet<number> = new Set([126, 127]);

/** Loads modules from `PYTHON_ROOT_VARIABLE`, never from the working directory. */
export const PYTHON_BRIDGE_PROGRAM =
  "import os, sys; sys.path[:] = [os.environ['CONFORMETRY_PYTHON_ROOT'], *filter(None, sys.path)]; from python.bridge import main; main()";

/** Guidance shown when Python started but gave no result. */
export const PYTHON_FAILED_FIX =
  "Python started but gave no result to compare, so this file went unchecked; the message says what it stopped on.";

/** Names the bridge's folder, whose path a shell could expand. */
export const PYTHON_ROOT_VARIABLE = "CONFORMETRY_PYTHON_ROOT";

/** Guidance shown when the command could not start. */
export const PYTHON_UNAVAILABLE_FIX =
  "Install Python 3, or set `python: { command }` in the conformetry configuration to the command that starts it, such as `uv run python`; conformetry validates Python files through the interpreter's own ast module.";
