// 🛠️ Utilities

import path from "node:path";

import { ExecutionService, stderrOf } from "@codebase/processes";

import { OXLINT_BINARY } from "./oxlint.constants";
import { buildOxlintArguments } from "./oxlint.utilities";

import type { BuildOxlintArguments } from "./oxlint.types";
import type { ExecutionResult } from "@codebase/processes";

/** Runs oxlint over the given project roots and returns its output. */
export async function runOxlint(
  args: BuildOxlintArguments,
): Promise<ExecutionResult> {
  const result = await new ExecutionService().executeAsync(
    [
      path.join(args.workspaceRoot, OXLINT_BINARY),
      ...buildOxlintArguments(args),
    ],
    { cwd: args.workspaceRoot },
  );

  return { ...result, stderr: stderrOf(result) };
}
