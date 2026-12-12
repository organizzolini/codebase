// 🛠️ Utilities

import { DEFAULT_IGNORE_PATH } from "./oxlint.constants";
import { runOxlint } from "./oxlint.runner";

import type {
  OxlintExecutorContext,
  OxlintExecutorOptions,
} from "./oxlint.types";

/** Fails one project's task when oxlint reports an error under its `src` directory. */
export default async function oxlintExecutor(
  options: OxlintExecutorOptions,
  context: OxlintExecutorContext,
): Promise<{ success: boolean }> {
  if (context.projectName === undefined) {
    throw new Error("The oxlint executor must be run against a project.");
  }

  const root = context.projectGraph.nodes[context.projectName]?.data.root;

  if (root === undefined) {
    throw new Error(
      `The project graph has no project named ${context.projectName}.`,
    );
  }

  const result = await runOxlint({
    configuration: options.configuration,
    fix: options.fix === true,
    format: "default",
    ignorePath: options.ignorePath ?? DEFAULT_IGNORE_PATH,
    roots: [root],
    workspaceRoot: context.root,
  });

  process.stdout.write(`${result.stdout}${result.stderr}`);

  return { success: result.status === 0 };
}
