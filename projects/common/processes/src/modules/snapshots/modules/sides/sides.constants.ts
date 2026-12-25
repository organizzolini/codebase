import type { ExecutionResult } from "../../../execution/execution.types";
import type { SideFailure } from "./sides.types";

// 🔐 Private Constants

/** The signals a process out of memory dies by. */
const OUT_OF_MEMORY_SIGNALS = new Set<NodeJS.Signals>(["SIGABRT", "SIGKILL"]);

/** Ahead of the stack dump V8 prints as it aborts. */
const NATIVE_STACK_MARKER = "----- Native stack trace -----";

/** How much of a killed side's standard error is repeated. */
const STDERR_TAIL_CHARACTERS = 2000;

// 🔑 Public Constants

/** A side, in words. */
export const SIDE_NAMES = {
  after: "the side after",
  before: "the side before the branch",
} as const;

/** Node flags that would make a child wait, rerun or refuse. */
export const UNSAFE_FLAG =
  /^(--inspect|--eval$|--print$|--input-type$|-e$|-p$|-pe$)/;

/** Flags whose value may be the next argument. */
export const VALUED_FLAGS = new Set([
  "--eval",
  "--input-type",
  "--inspect-port",
  "--inspect-publish-uid",
  "--print",
  "-e",
  "-p",
  "-pe",
]);

/** What a side with no command reports. */
export const NOTHING_RAN: ExecutionResult = {
  status: 0,
  stderr: "",
  stdout: "",
  timedOut: false,
};

// 🚨 Errors

/** Raised when a side ended well and left no output that can be read. */
export class SideOutputError extends Error {
  constructor(side: keyof typeof SIDE_NAMES, reason: string) {
    super(`❌ ${SIDE_NAMES[side]} wrote no output that can be read: ${reason}`);
    this.name = "SideOutputError";
  }
}

/** Raised when the command of one side, or of both, did not exit 0. */
export class SidesFailedError extends Error {
  constructor(failures: SideFailure[]) {
    super(
      failures.map((failure) => SidesFailedError.describe(failure)).join("\n"),
    );
    this.name = "SidesFailedError";
  }

  /** One side's line of the failure message. */
  private static describe([side, result]: SideFailure): string {
    const { failure, status, stderr, stdout } = result;

    if (failure?.signal !== undefined) {
      return SidesFailedError.describeSignal(side, failure.signal, stderr);
    }

    const reason = failure ? `: ${failure.message}` : "";
    // Some tools log their errors to standard output.
    const printed = stderr.trim() || stdout.trim();

    return `❌ ${side} exited ${String(status)}${reason}${printed && `\n${printed}`}`;
  }

  /** A killed side's line, with the end of what it logged. */
  private static describeSignal(
    ...[side, signal, stderr]: [keyof typeof SIDE_NAMES, NodeJS.Signals, string]
  ): string {
    const memory = OUT_OF_MEMORY_SIGNALS.has(signal)
      ? ": it probably ran out of memory"
      : "";
    const [logged = ""] = stderr.split(NATIVE_STACK_MARKER);
    const tail = logged.trim().slice(-STDERR_TAIL_CHARACTERS);

    return `❌ ${SIDE_NAMES[side]} was killed by ${signal}${memory}${tail && `\n${tail}`}`;
  }
}
