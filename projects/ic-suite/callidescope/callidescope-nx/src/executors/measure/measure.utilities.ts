// 🛠️ Utilities

import {
  resolveOptionsService,
  resolvePublishService,
  resolveScopeService,
} from "../../plugin-context.utilities";

import type { RunTraceResult } from "../../modules/plugin/plugin.types";
import type { MeasureExecutorOptions } from "./executor.types";
import type { ExecutorContext } from "@nx/devkit";

// 🌎 Public Functions

/** Whether the run names no project of its own to read. */
export async function namesNoProject(
  options: MeasureExecutorOptions,
): Promise<boolean> {
  const optionsService = await resolveOptionsService();

  return (
    optionsService.readStringList(options.projects).length === 0 &&
    optionsService.readStringList(options.tags).length === 0
  );
}

/**
 * Writes one task's reports: every project's for the workspace's own target, unless projects are named.
 */
export async function publishReports(args: {
  context: ExecutorContext;
  options: MeasureExecutorOptions;
}): Promise<RunTraceResult> {
  const { context, options } = args;
  const isWorkspace =
    options.workspace === true && (await namesNoProject(options));
  const scopeService = await resolveScopeService();
  const scope = isWorkspace
    ? undefined
    : await scopeService.resolveScope({ context, label: "measure", options });

  // No directory would read as every directory.
  if (scope?.directories.length === 0) {
    return { ok: true, report: "" };
  }

  const optionsService = await resolveOptionsService();
  const publishService = await resolvePublishService();

  return publishService.publish({
    configurationPath: optionsService.readConfiguration(options.configuration),
    scope:
      scope === undefined
        ? undefined
        : {
            directories: scope.directories,
            judgedProjectNames: scope.selectedDirectories,
          },
    workspaceRoot: context.root,
  });
}
