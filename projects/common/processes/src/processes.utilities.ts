import type {
  Command,
  ExecutionResult,
} from "./modules/execution/execution.types";

// 🌎 Public Functions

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
