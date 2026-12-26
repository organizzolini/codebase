// 🛠️ Utilities

import { RunService } from "@coinagerie/core";

import { openRunContext } from "../../modules/plugin/plugin-context.utilities";

import { resolveTask, settle } from "./executor.utilities";

import type {
  MeasureExecutorContext,
  MeasureExecutorOptions,
} from "./executor.types";
import type { BatchVerdict } from "@coinagerie/core";

/** Judges one project's glossaries against its code's words, in this process. */
export default async function measureExecutor(
  options: MeasureExecutorOptions,
  context: MeasureExecutorContext,
): Promise<{ success: boolean }> {
  // The run is called from here, not through a helper: every frame between
  // this and the analysis deepens the call stack the gate measures.
  const task = resolveTask({ context, options });
  const runContext = await openRunContext();
  let outcome: BatchVerdict[] | Error;

  try {
    outcome = await runContext.get(RunService).batch({
      directories: [task.directory],
      mode: options.write === true ? "write" : "check",
      projectConfigurationPath: options.projectConfigurationPath,
      workspaceRoot: context.root,
    });
  } catch (error) {
    outcome = error instanceof Error ? error : new Error(String(error));
  } finally {
    await runContext.close();
  }

  const outcomes = Object.values(settle({ outcome, tasks: [task] }));

  process.stdout.write(
    `${outcomes.map(({ terminalOutput }) => terminalOutput).join("\n")}\n`,
  );

  return { success: outcomes.every(({ success }) => success) };
}
