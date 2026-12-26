// 🛠️ Utilities

import path from "node:path";

import { ChangesService, ComparisonService, RunService } from "@codometer/core";

import { openRunContext } from "../../modules/plugin/plugin-context.utilities";

import type {
  CompareExecutorContext,
  CompareExecutorOptions,
} from "./executor.types";

/**
 * Reports what a branch changed, as `codometer compare` does, of the whole repository or of
 * one project.
 */
export default async function compareExecutor(
  options: CompareExecutorOptions,
  context: CompareExecutorContext,
): Promise<{ success: boolean }> {
  const runContext = await openRunContext();
  const flags = {
    ...options,
    base: options.base?.toString(),
    head: options.head?.toString(),
    maximumCharacters: options.maximumCharacters?.toString(),
  };

  try {
    const comparison = runContext.get(ComparisonService).readArguments({
      ...flags,
      config: path.resolve(context.root, options.config),
      directory: context.root,
    });
    const { report, types } = await runContext
      .get(ChangesService)
      .report({ ...comparison, project: options.projectDirectory });

    await runContext.get(RunService).emitChanges(flags, report, types);

    return { success: true };
  } catch (error: unknown) {
    process.stdout.write(
      `${error instanceof Error ? error.message : String(error)}\n`,
    );

    return { success: false };
  } finally {
    await runContext.close();
  }
}
