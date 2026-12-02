import type { ExecutionResult } from "@codebase/processes";

/**
 * What a command wrote to standard error, followed by why it never ran or was stopped.
 * A command that is not installed prints nothing, so its reason is all there is to quote.
 */
export function stderrOf(
  result: Pick<ExecutionResult, "failure" | "stderr">,
): string {
  return `${result.stderr}${result.failure?.message ?? ""}`;
}
