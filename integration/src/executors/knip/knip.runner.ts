// 🛠️ Utilities

import path from "node:path";

import { ExecutionService } from "@codebase/processes";

import { KNIP_BINARY } from "./knip.constants";
import { buildKnipArguments } from "./knip.utilities";

import type { BuildKnipArguments } from "./knip.types";
import type { ExecutionResult } from "@codebase/processes";

/**
 * Runs knip over the given workspaces and returns what it printed.
 * The one place knip starts, so single and batch runs match.
 */
export async function runKnip(
  args: Omit<BuildKnipArguments, "directory"> & { workspaceRoot: string },
): Promise<ExecutionResult> {
  const execution = new ExecutionService();
  const result = await execution.executeAsync([
    path.join(args.workspaceRoot, KNIP_BINARY),
    ...buildKnipArguments({ ...args, directory: args.workspaceRoot }),
  ]);

  // A binary that never started printed nothing, so its reason is all there is to show.
  return { ...result, stderr: execution.stderrOf(result) };
}
