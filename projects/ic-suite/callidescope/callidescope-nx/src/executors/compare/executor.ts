// 🛠️ Utilities

import {
  NOTHING_CHANGED,
  readMaximumCharacters,
  refuseComparisonOutput,
} from "@callidescope/core";

import { NO_AFFECTED_PROJECTS } from "../../modules/plugin/plugin.constants";

import {
  compareSelection,
  deliverReport,
  selectComparison,
} from "./compare.utilities";

import type { CompareExecutorOptions } from "./executor.types";
import type { ExecutorContext } from "@nx/devkit";

/**
 * Reports how the call stacks changed since a base ref, of one project or of every affected one. It passes whatever changed.
 */
export default async function compareExecutor(
  options: CompareExecutorOptions,
  context: ExecutorContext,
): Promise<{ success: boolean }> {
  const { output } = options;
  refuseComparisonOutput(output);

  const maximumCharacters = readMaximumCharacters(options.maximumCharacters);
  const selection = await selectComparison(options, context);

  // No directory would read as every directory.
  if (selection.directories.length === 0) {
    process.stdout.write(NO_AFFECTED_PROJECTS);
    await deliverReport({ emptyMessage: "", output, report: "" });

    return { success: true };
  }

  const report = await compareSelection({
    maximumCharacters,
    selection,
    workingDirectory: context.root,
  });
  await deliverReport({ emptyMessage: NOTHING_CHANGED, output, report });

  return { success: true };
}
