// 🔐 Private Constants

// 🔑 Public Constants

/** Weight for a bridge finding that declares none. */
export const DEFAULT_BRIDGE_WEIGHT = 1;

/** Loads modules from `PYTHON_ROOT_VARIABLE`, never from the working directory. */
export const PYTHON_BRIDGE_PROGRAM =
  "import os, sys; sys.path[:] = [os.environ['CONFORMETRY_PYTHON_ROOT'], *filter(None, sys.path)]; from python.bridge import main; main()";

/** Names the bridge's folder, whose path a shell could expand. */
export const PYTHON_ROOT_VARIABLE = "CONFORMETRY_PYTHON_ROOT";

/** Guidance shown when the interpreter is missing or the bridge fails. */
export const PYTHON_UNAVAILABLE_FIX =
  "Install Python 3, or set `python: { command }` in the conformetry configuration to the command that starts it, such as `uv run python`; conformetry validates Python files through the interpreter's own ast module.";
