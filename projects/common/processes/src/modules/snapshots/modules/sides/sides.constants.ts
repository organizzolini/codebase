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

/** What a `data:` URL holds, in base64. */
export const DATA_URL_PAYLOAD = /data:[^,\s"']*;base64,([A-Za-z0-9+/=]+)/g;

/** A TypeScript loader, by name or by the path of one. */
export const TYPESCRIPT_LOADER_NAME =
  /(^|[\s"'/=\\])(@swc-node[/\\]register|ts-node|tsx)($|[\s"'/\\])/;

/** The flags that load TypeScript, resolved from where the script runs. */
export const TYPESCRIPT_LOADER = [
  "--import",
  "@swc-node/register/esm-register",
];

/** Node flags that would make a child wait, rerun or refuse. */
export const UNSAFE_FLAG =
  /^(--inspect|--watch|--(eval|print|input-type|check|test)$|-(c|e|p|pe)$)/;

/** Flags whose value may be the next argument. */
export const VALUED_FLAGS = new Set([
  "--eval",
  "--input-type",
  "--inspect-port",
  "--inspect-publish-uid",
  "--print",
  "--watch-kill-signal",
  "--watch-path",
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

/** Raised when a side, or both, ended well with no output to read. */
export class SideOutputError extends Error {
  constructor(failures: [side: keyof typeof SIDE_NAMES, reason: string][]) {
    super(
      failures
        .map(
          ([side, reason]) =>
            `❌ ${SIDE_NAMES[side]} wrote no output that can be read: ${reason}`,
        )
        .join("\n"),
    );
    this.name = "SideOutputError";
  }
}

/** Raised when a side's request file cannot be written. */
export class SideRequestError extends Error {
  constructor(side: keyof typeof SIDE_NAMES, reason: string) {
    super(`❌ ${SIDE_NAMES[side]} could not be asked: ${reason}`);
    this.name = "SideRequestError";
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

    return `❌ ${SIDE_NAMES[side]} exited ${String(status)}${reason}${printed && `\n${printed}`}`;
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

  /** What a failed side printed that its line leaves out. */
  static leftOut({ failure, stderr, stdout }: ExecutionResult): string {
    if (failure?.signal === undefined) {
      // Standard output is the line's own when nothing else was printed.
      return stderr.trim() === "" ? "" : stdout;
    }

    const [logged = ""] = stderr.split(NATIVE_STACK_MARKER);
    const head = logged.trim().slice(0, -STDERR_TAIL_CHARACTERS);

    return `${stdout}${head && `${head}\n`}`;
  }
}
