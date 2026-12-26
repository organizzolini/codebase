// 🛠️ Utilities

import { RunService } from "@coinagerie/core";

import { CheckService } from "../../modules/check/check.service";
import { openRunContext } from "../../modules/plugin/plugin-context.utilities";

import type {
  CheckExecutorContext,
  CheckExecutorOptions,
} from "../../modules/check/check.types";

/** Judges one project's glossaries against its code's words, in this process. */
export default async function checkExecutor(
  options: CheckExecutorOptions,
  context: CheckExecutorContext,
): Promise<{ success: boolean }> {
  // The run is called from here, not through a helper: every frame between
  // this and the analysis deepens the call stack the gate measures.
  const runContext = await openRunContext();

  try {
    const checkService = runContext.get(CheckService);
    const task = checkService.resolveTask({ context, options });
    const outcome = await runContext
      .get(RunService)
      .batch({
        directories: [task.directory],
        mode: options.write === true ? "write" : "check",
        projectConfigurationPath: options.projectConfigurationPath,
        workspaceRoot: context.root,
      })
      .catch((error: unknown) =>
        error instanceof Error ? error : new Error(String(error)),
      );
    const outcomes = Object.values(
      checkService.settle({ outcome, tasks: [task] }),
    );

    process.stdout.write(
      `${outcomes.map(({ terminalOutput }) => terminalOutput).join("\n")}\n`,
    );

    return { success: outcomes.every(({ success }) => success) };
  } finally {
    await runContext.close();
  }
}
