// 🛠️ Utilities

import { NOTHING_CHANGED } from "@callidescope/core";

import { NO_AFFECTED_PROJECTS } from "../../modules/plugin/plugin.constants";
import { resolveComparisonDeliveryService } from "../../plugin-context.utilities";

import { renderSelection, selectComparison } from "./compare.utilities";

import type { CompareExecutorOptions } from "./executor.types";
import type { ExecutorContext } from "@nx/devkit";

/**
 * Reports how the call stacks changed since a base ref, of one project or of every affected one. It passes whatever changed.
 */
export default async function compareExecutor(
  options: CompareExecutorOptions,
  context: ExecutorContext,
): Promise<{ success: boolean }> {
  const comparisonDeliveryService = await resolveComparisonDeliveryService();
  const destination = comparisonDeliveryService.readDestination(options);
  const selection = await selectComparison(options, context);

  // No directory would read as every directory.
  if (selection.directories.length === 0) {
    process.stdout.write(NO_AFFECTED_PROJECTS);
    await comparisonDeliveryService.deliverNothing(destination);
  } else {
    await comparisonDeliveryService.deliver({
      destination,
      markdown: await renderSelection({
        maximumCharacters: destination.maximumCharacters,
        selection,
        workingDirectory: context.root,
      }),
      nothingChanged: NOTHING_CHANGED,
    });
  }

  return { success: true };
}
