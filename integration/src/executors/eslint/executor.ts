// 🛠️ Utilities

import { runEslintAlone } from "./eslint.runner";
import { resolveEslintOptions } from "./eslint.utilities";

import type {
  EslintExecutorContext,
  EslintExecutorOptions,
} from "./eslint.types";

/**
 * Fails one project's task when ESLint reports an error under its root.
 * Runs when batching is off or a task stands alone.
 */
export default async function eslintExecutor(
  options: EslintExecutorOptions,
  context: EslintExecutorContext,
): Promise<{ success: boolean }> {
  if (context.projectName === undefined) {
    throw new Error("The eslint executor must be run against a project.");
  }

  const root = context.projectGraph.nodes[context.projectName]?.data.root;

  if (root === undefined) {
    throw new Error(
      `The project graph has no project named ${context.projectName}.`,
    );
  }

  const resolved = resolveEslintOptions(options);
  const result = await runEslintAlone({
    ...resolved,
    projectRoot: root,
    workspaceRoot: context.root,
  });

  process.stdout.write(`${result.stdout}${result.stderr}`);

  return { success: result.status === 0 };
}
