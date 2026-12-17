// 🔐 Private Constants

// 🔑 Public Constants

/** Weight for a bridge finding that declares none. */
export const DEFAULT_BRIDGE_WEIGHT = 1;

/** Interpreter used to run the validator bridge. */
export const PYTHON_EXECUTABLE = "python3";

/** Module the bridge is invoked as, resolved against the package's `src`. */
export const PYTHON_BRIDGE_MODULE = "python.bridge";

/** Guidance shown when the interpreter is missing or the bridge fails. */
export const PYTHON_UNAVAILABLE_FIX =
  "Install Python 3 and ensure `python3` is on PATH; conformetry validates Python files through the interpreter's own ast module.";
