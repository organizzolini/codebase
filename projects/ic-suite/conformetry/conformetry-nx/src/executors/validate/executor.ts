import path from "node:path";

import { z } from "zod";

// 🛠️ Utilities

import { resolvePluginService } from "../../plugin-context.utilities";

import type { ValidateExecutorOptions } from "./executor.types";
import type { ExecutorContext } from "@nx/devkit";

const targetOptionsSchema = z.object({
  configurationPath: z.string().optional(),
});

/** Whether the target's inputs were inferred from the configuration of this run. */
function isHashedConfiguration(
  { configurationPath }: ValidateExecutorOptions,
  { root, target }: ExecutorContext,
): boolean {
  const declared = targetOptionsSchema.parse(target?.options ?? {});

  if (configurationPath !== declared.configurationPath) {
    return false;
  }

  if (configurationPath === undefined || target?.inputs === undefined) {
    return true;
  }

  const file = path
    .relative(root, path.resolve(root, configurationPath))
    .replaceAll("\\", "/");

  return (
    file.startsWith("../") || target.inputs.includes(`{workspaceRoot}/${file}`)
  );
}

/**
 * Validates one project's instances against their conformetry templates.
 *
 * Inferred onto every project holding an instance, so `nx affected` covers only what changed.
 */
export default async function validateExecutor(
  options: ValidateExecutorOptions,
  context: ExecutorContext,
): Promise<{ success: boolean }> {
  const projectName = context.projectName;

  if (projectName === undefined) {
    throw new Error(
      "The conformetry validate executor must be run against a project.",
    );
  }

  const projectConfiguration =
    context.projectsConfigurations.projects[projectName];

  if (projectConfiguration === undefined) {
    throw new Error(`Unknown project: ${projectName}.`);
  }

  if (!isHashedConfiguration(options, context)) {
    throw new Error(
      `The target's cached result depends on another configuration, so ${String(options.configurationPath)} was not read. Register @conformetry/nx once more in nx.json, with that configurationPath and a validateTargetName of its own.`,
    );
  }

  const pluginService = await resolvePluginService();
  const result = await pluginService.runValidation({
    ...(options.languages === undefined
      ? {}
      : { languageNames: options.languages }),
    options,
    ...(options.threshold === undefined
      ? {}
      : { threshold: options.threshold }),
    projectRoot: projectConfiguration.root,
    workspaceRoot: context.root,
  });

  // The report is the executor's product rather than a log line, so it goes
  // to stdout verbatim — which is also what lets the suppression go away.
  process.stdout.write(`${result.report}\n`);

  return { success: result.ok };
}
