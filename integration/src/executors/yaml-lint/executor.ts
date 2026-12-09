// 🛠️ Utilities

import { DEFAULT_UV_PROJECT } from "./yaml-lint.constants";
import { runYamlLint } from "./yaml-lint.runner";

import type {
  YamlLintExecutorContext,
  YamlLintExecutorOptions,
} from "./yaml-lint.types";

/**
 * Fails one project's task when yamllint finds an error under its root.
 * Runs when batching is off or a task stands alone.
 */
export default async function yamlLintExecutor(
  options: YamlLintExecutorOptions,
  context: YamlLintExecutorContext,
): Promise<{ success: boolean }> {
  if (context.projectName === undefined) {
    throw new Error("The yaml-lint executor must be run against a project.");
  }

  const root = context.projectGraph.nodes[context.projectName]?.data.root;

  if (root === undefined) {
    throw new Error(
      `The project graph has no project named ${context.projectName}.`,
    );
  }

  const result = await runYamlLint({
    configuration: options.configuration,
    format: "standard",
    project: options.project ?? DEFAULT_UV_PROJECT,
    roots: [root],
    workspaceRoot: context.root,
  });

  process.stdout.write(`${result.stdout}${result.stderr}`);

  return { success: result.status === 0 };
}
