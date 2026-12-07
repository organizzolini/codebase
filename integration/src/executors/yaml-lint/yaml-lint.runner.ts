// 🛠️ Utilities

import { ExecutionService, stderrOf } from "@codebase/processes";

import { buildYamlLintArguments } from "./yaml-lint.utilities";

import type { BuildYamlLintArguments } from "./yaml-lint.types";
import type { ExecutionResult } from "@codebase/processes";

/**
 * Runs yamllint via `uv` over the given roots and returns what it printed.
 * The one place yamllint starts, so single and batch runs match.
 */
export async function runYamlLint(
  args: BuildYamlLintArguments & { workspaceRoot: string },
): Promise<ExecutionResult> {
  const result = await new ExecutionService().executeAsync(
    ["uv", ...buildYamlLintArguments(args)],
    { cwd: args.workspaceRoot },
  );

  // A binary that never started printed nothing, so its reason is all there is to show.
  return { ...result, stderr: stderrOf(result) };
}
