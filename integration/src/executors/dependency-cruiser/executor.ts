// 🛠️ Utilities

import { runDependencyCruiser } from "./dependency-cruiser.utilities";

import type {
  DependencyCruiserExecutorContext,
  DependencyCruiserExecutorOptions,
} from "./dependency-cruiser.types";

/**
 * Fails one project's task when dependency-cruiser reports an error violation under its root.
 * Runs when batching is off or a task stands alone.
 */
export default async function dependencyCruiserExecutor(
  options: DependencyCruiserExecutorOptions,
  context: DependencyCruiserExecutorContext,
): Promise<{ success: boolean }> {
  if (context.projectName === undefined) {
    throw new Error(
      "The dependency-cruiser executor must be run against a project.",
    );
  }

  const root = context.projectGraph.nodes[context.projectName]?.data.root;

  if (root === undefined) {
    throw new Error(
      `The project graph has no project named ${context.projectName}.`,
    );
  }

  const result = await runDependencyCruiser({
    configuration: options.configuration,
    format: "native",
    roots: [root],
    workspaceRoot: context.root,
  });

  process.stdout.write(`${result.stdout}${result.stderr}`);

  return { success: result.status === 0 };
}
