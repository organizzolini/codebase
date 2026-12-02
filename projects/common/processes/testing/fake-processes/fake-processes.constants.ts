// ♟️ Constants
import type { ExecutionResult } from "../../src/index";

/** The result of a command nothing scripted: it exits 0 with no output. */
export const DEFAULT_RESULT: ExecutionResult = {
  status: 0,
  stderr: "",
  stdout: "",
  timedOut: false,
};

/** Where every command the locator fake finds is said to live. */
export const FAKE_BINARY_DIRECTORY = "/fake/bin";
