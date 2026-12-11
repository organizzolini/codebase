// 🛠️ Utilities

import path from "node:path";

import { ExecutionService, stderrOf } from "@codebase/processes";

import { OXFMT_BINARY } from "./oxfmt.constants";
import { buildOxfmtArguments } from "./oxfmt.utilities";

import type { BuildOxfmtArguments } from "./oxfmt.types";
import type { ExecutionResult } from "@codebase/processes";

/** Runs oxfmt over the given project roots and returns its output. */
export async function runOxfmt(
  args: BuildOxfmtArguments & { workspaceRoot: string },
): Promise<ExecutionResult> {
  const result = await new ExecutionService().executeAsync(
    [path.join(args.workspaceRoot, OXFMT_BINARY), ...buildOxfmtArguments(args)],
    { cwd: args.workspaceRoot },
  );

  return { ...result, stderr: stderrOf(result) };
}
