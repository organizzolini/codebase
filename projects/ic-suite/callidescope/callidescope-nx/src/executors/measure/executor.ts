// 🛠️ Utilities

import {
  EMPTY_SCOPE_REPORT,
  NOT_COVERED_REPORT,
} from "../../modules/plugin/plugin.constants";
import {
  resolveOptionsService,
  resolvePluginService,
  resolveScopeService,
} from "../../plugin-context.utilities";

import { namesNoProject, publishReports } from "./measure.utilities";

import type { MeasureExecutorOptions } from "./executor.types";
import type { ExecutorContext } from "@nx/devkit";

/**
 * Fails one project's task when its call stacks break their limits, or writes its reports.
 */
export default async function measureExecutor(
  options: MeasureExecutorOptions,
  context: ExecutorContext,
): Promise<{ success: boolean }> {
  if (options.write === true) {
    const written = await publishReports({ context, options });

    process.stdout.write(`${written.report}\n`);

    return { success: written.ok };
  }

  if (options.covered === false && (await namesNoProject(options))) {
    process.stdout.write(`${NOT_COVERED_REPORT}\n`);

    return { success: true };
  }

  const scopeService = await resolveScopeService();
  const scope = await scopeService.resolveScope({
    context,
    label: "measure",
    options,
  });

  // With nothing to trace there is no verdict, so this records a failure rather than a pass.
  // A green task here would call the project clean without having read it.
  if (scope.directories.length === 0) {
    process.stdout.write(`${EMPTY_SCOPE_REPORT}\n`);

    return { success: false };
  }

  const optionsService = await resolveOptionsService();
  const pluginService = await resolvePluginService();
  const result = await pluginService.runCheck({
    configurationPath: optionsService.readConfiguration(options.configuration),
    directories: scope.directories,
    judgedProjectNames: scope.selectedDirectories,
    workspaceRoot: context.root,
  });

  // The findings are the executor's product rather than a log line, so they go
  // to stdout verbatim — and they go there whether or not the check passed,
  // because a report saying nothing was found is how a reader tells a green
  // check from one that never ran.
  process.stdout.write(`${result.report}\n`);

  return { success: result.ok };
}
