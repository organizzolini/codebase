// 🛠️ Utilities

import path from "node:path";

import { ExecutionService } from "@codebase/processes";

import { MARKDOWN_LINT_BINARY } from "./markdown-lint.constants";
import { buildMarkdownLintArguments } from "./markdown-lint.utilities";

import type { BuildMarkdownLintArguments } from "./markdown-lint.types";
import type { ExecutionResult } from "@codebase/processes";

/**
 * Runs markdownlint-cli2 over the given roots and returns what it printed.
 * The one place markdownlint-cli2 starts, so single and batch runs match.
 */
export async function runMarkdownLint(
  args: BuildMarkdownLintArguments & { workspaceRoot: string },
): Promise<ExecutionResult> {
  const execution = new ExecutionService();
  const result = await execution.executeAsync(
    [
      path.join(args.workspaceRoot, MARKDOWN_LINT_BINARY),
      ...buildMarkdownLintArguments(args),
    ],
    { cwd: args.workspaceRoot },
  );

  // A binary that never started printed nothing, so its reason is all there is to show.
  return { ...result, stderr: execution.stderrOf(result) };
}
