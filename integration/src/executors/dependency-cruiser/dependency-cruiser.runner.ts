// 🛠️ Utilities

import path from "node:path";

import { ExecutionService } from "@codebase/processes";

import { DEPENDENCY_CRUISER_BINARY } from "./dependency-cruiser.constants";
import { buildDependencyCruiserArguments } from "./dependency-cruiser.utilities";

import type { BuildDependencyCruiserArguments } from "./dependency-cruiser.types";
import type { ExecutionResult } from "@codebase/processes";

/**
 * Runs dependency-cruiser over the given project roots and returns what it printed.
 * The one place depcruise starts, so single and batch runs match.
 */
export async function runDependencyCruiser(
  args: BuildDependencyCruiserArguments & { workspaceRoot: string },
): Promise<ExecutionResult> {
  const execution = new ExecutionService();
  const result = await execution.executeAsync(
    [
      path.join(args.workspaceRoot, DEPENDENCY_CRUISER_BINARY),
      ...buildDependencyCruiserArguments(args),
    ],
    { cwd: args.workspaceRoot },
  );

  // A binary that never started printed nothing, so its reason is all there is to show.
  return { ...result, stderr: execution.stderrOf(result) };
}
