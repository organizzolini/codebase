// 🔐 Private Constants

// 🔑 Public Constants

/** Weight for a bridge finding that declares none. */
export const DEFAULT_BRIDGE_WEIGHT = 1;

/** Loads modules from its argument, never from the working directory. */
export const PYTHON_BRIDGE_PROGRAM =
  "import sys; sys.path[:] = [sys.argv[1], *filter(None, sys.path)]; from python.bridge import main; main()";

/** Guidance shown when the interpreter is missing or the bridge fails. */
export const PYTHON_UNAVAILABLE_FIX =
  "Install Python 3, or set `python: { command }` in the conformetry configuration to the command that starts it, such as `uv run python`; conformetry validates Python files through the interpreter's own ast module.";
