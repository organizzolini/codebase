import type { LanguageValidatorDescriptor } from "../../languages.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** Starts Python where the configuration names no command. */
export const DEFAULT_PYTHON_COMMAND = "python3";

/** Extensions the Python validator claims; notebooks are absent. */
export const PYTHON_VALIDATOR_FILE_EXTENSIONS = [".py"];

/** Identifies the Python language to the orchestrator and the `--languages` filter. */
export const PYTHON_VALIDATOR_DESCRIPTOR: LanguageValidatorDescriptor = {
  description: "Checks Python structure and comments against templates",
  fileExtensions: PYTHON_VALIDATOR_FILE_EXTENSIONS,
  name: "python",
};
