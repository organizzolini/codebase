import type { ExecutionResult } from "../../../execution/execution.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** What a side with no command reports. */
export const NOTHING_RAN: ExecutionResult = {
  status: 0,
  stderr: "",
  stdout: "",
  timedOut: false,
};

// 🚨 Errors

/** Raised when the command of one side, or of both, did not exit 0. */
export class SidesFailedError extends Error {
  constructor(failures: [side: string, result: ExecutionResult][]) {
    super(
      failures
        .map(([side, { failure, status, stderr, stdout }]) => {
          const reason = failure ? `: ${failure.message}` : "";
          // Some tools log their errors to standard output.
          const printed = stderr.trim() || stdout.trim();

          return `❌ ${side} exited ${String(status)}${reason}${printed && `\n${printed}`}`;
        })
        .join("\n"),
    );
    this.name = "SidesFailedError";
  }
}
