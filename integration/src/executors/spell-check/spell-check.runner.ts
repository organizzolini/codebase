// 🛠️ Utilities

import path from "node:path";

import { ExecutionService } from "@codebase/processes";

import { stderrOf } from "../../integration.utilities";

import { CSPELL_BINARY } from "./spell-check.constants";
import { buildCspellArguments } from "./spell-check.utilities";

import type { BuildCspellArguments } from "./spell-check.types";
import type { ExecutionResult } from "@codebase/processes";

/**
 * Runs cspell over the given roots and returns what it printed.
 * The one place cspell starts, so single and batch runs match.
 */
export async function runCspell(
  args: BuildCspellArguments & { workspaceRoot: string },
): Promise<ExecutionResult> {
  const result = await new ExecutionService().executeAsync([
    path.join(args.workspaceRoot, CSPELL_BINARY),
    ...buildCspellArguments(args),
  ]);

  // A binary that never started printed nothing, so its reason is all there is to show.
  return { ...result, stderr: stderrOf(result) };
}
