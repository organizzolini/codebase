import type { ExecutionResult } from "../../src/index";

// 🔐 Private Constants

// 🔑 Public Constants

/** The result of an unscripted command: exit 0, no output. */
export const DEFAULT_RESULT: ExecutionResult = {
  status: 0,
  stderr: "",
  stdout: "",
  timedOut: false,
};

/** Where every command the locator fake finds is said to live. */
export const FAKE_BINARY_DIRECTORY = "/fake/bin";
