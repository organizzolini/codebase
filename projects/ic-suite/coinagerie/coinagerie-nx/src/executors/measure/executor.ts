// 🛠️ Utilities

import { RunService } from "@coinagerie/core";

import { MeasureTaskService } from "../../modules/measure-task/measure-task.service";
import { openRunContext } from "../../modules/plugin/plugin-context.utilities";

import type {
  MeasureExecutorContext,
  MeasureExecutorOptions,
} from "../../modules/measure-task/measure-task.types";

/** Judges one project's glossaries against its code's words, in this process. */
export default async function measureExecutor(
  options: MeasureExecutorOptions,
  context: MeasureExecutorContext,
): Promise<{ success: boolean }> {
  // The run is called from here, not through a helper: every frame between
  // this and the analysis deepens the call stack the gate measures.
  const runContext = await openRunContext();

  try {
    const measureTaskService = runContext.get(MeasureTaskService);
    const task = measureTaskService.resolveTask({ context, options });
    const outcome = await runContext
      .get(RunService)
      .measureDirectories({
        directories: [task.directory],
        mode: options.write === true ? "write" : "check",
        projectConfigurationPath: options.projectConfigurationPath,
        workspaceRoot: context.root,
      })
      .catch((error: unknown) =>
        error instanceof Error ? error : new Error(String(error)),
      );
    const outcomes = Object.values(
      measureTaskService.settle({ outcome, tasks: [task] }),
    );

    process.stdout.write(
      `${outcomes.map(({ terminalOutput }) => terminalOutput).join("\n")}\n`,
    );

    return { success: outcomes.every(({ success }) => success) };
  } finally {
    await runContext.close();
  }
}
