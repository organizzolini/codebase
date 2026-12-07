import { ABNORMAL_EXIT_STATUS } from "./execution.constants";

import type {
  Command,
  ExecutionFailure,
  ExecutionOptions,
  ExecutionResult,
} from "./execution.types";
import type { StdioOptions } from "node:child_process";

// 🌎 Public Functions

/** Assembles a result, reporting a process that never started or was signalled as status 1. */
export function buildResult(finished: {
  failure?: ExecutionFailure | undefined;
  status: null | number;
  stderr: string;
  stdout: string;
  timedOut: boolean;
}): ExecutionResult {
  const { failure, status, stderr, stdout, timedOut } = finished;

  return {
    ...(failure === undefined ? {} : { failure }),
    stderr,
    stdout,
    timedOut,
    // A negative status is libuv's code for a process that never started.
    status: status !== null && status >= 0 ? status : ABNORMAL_EXIT_STATUS,
  };
}

/** Writes a command as one line, for messages. */
export function commandLine(command: Command): string {
  return command.join(" ");
}

/**
 * Says what went wrong, from anything a failed step threw.
 * @returns Its message, or the thrown value as text.
 */
export function describeError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

/** Describes death by a signal, or nothing when there was none. */
export function describeSignal(
  signal: NodeJS.Signals | null,
): ExecutionFailure | undefined {
  return signal === null
    ? undefined
    : { message: `terminated by signal ${signal}` };
}

/** Describes anything thrown while setting a run up, such as a refused argument or a file that cannot be written. */
export function describeThrown(error: unknown): ExecutionFailure {
  return error instanceof Error
    ? {
        ...("code" in error && typeof error.code === "string"
          ? { code: error.code }
          : {}),
        message: error.message,
      }
    : { message: String(error) };
}

/**
 * Returns a finished process's stdout, or throws naming the failed command,
 * as `set -e` did in the shell scripts these commands replace.
 */
export function requireSuccess(result: ExecutionResult, line: string): string {
  if (result.status !== 0) {
    const detail = result.stderr.trim() || (result.failure?.message ?? "");

    throw new Error(
      `❌ ${line} exited ${String(result.status)}${detail === "" ? "" : `: ${detail}`}`,
    );
  }

  return result.stdout;
}

/**
 * Returns a required variable's value, or fails naming it when unset or
 * empty, as the shell scripts' `${NAME:?}` did.
 */
export function requireVariable(
  name: string,
  value: string | undefined,
): string {
  if (value === undefined || value === "") {
    throw new Error(`❌ ${name} is unset`);
  }

  return value;
}

/** The environment a child runs in: this process's plus `env`, or `env` alone. */
export function resolveEnvironment(
  options: ExecutionOptions,
): NodeJS.ProcessEnv {
  return options.replaceEnvironment === true
    ? { ...options.env }
    : { ...process.env, ...options.env };
}

/** Wires the three standard streams for an output mode and whether input is piped. */
export function resolveStdio(
  options: ExecutionOptions,
  descriptor: number | undefined,
): StdioOptions {
  const inherited = options.output === "inherit";
  const input =
    options.input === undefined
      ? inherited || options.output === "tee"
        ? "inherit"
        : "ignore"
      : "pipe";

  return [
    input,
    inherited ? "inherit" : (descriptor ?? "pipe"),
    inherited ? "inherit" : "pipe",
  ];
}

/**
 * What a command wrote to standard error, then why it never ran or was
 * stopped, as a command that is not installed prints nothing.
 */
export function stderrOf(
  result: Pick<ExecutionResult, "failure" | "stderr">,
): string {
  return `${result.stderr}${result.failure?.message ?? ""}`;
}

// 🔏 Private Functions
