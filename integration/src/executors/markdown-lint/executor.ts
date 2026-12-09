// 🛠️ Utilities

import { runMarkdownLint } from "./markdown-lint.runner";

import type {
  MarkdownLintExecutorContext,
  MarkdownLintExecutorOptions,
} from "./markdown-lint.types";

/**
 * Fails one project's task when markdownlint-cli2 finds an issue under its root.
 * Runs when batching is off or a task stands alone.
 */
export default async function markdownLintExecutor(
  options: MarkdownLintExecutorOptions,
  context: MarkdownLintExecutorContext,
): Promise<{ success: boolean }> {
  if (context.projectName === undefined) {
    throw new Error(
      "The markdown-lint executor must be run against a project.",
    );
  }

  const root = context.projectGraph.nodes[context.projectName]?.data.root;

  if (root === undefined) {
    throw new Error(
      `The project graph has no project named ${context.projectName}.`,
    );
  }

  const result = await runMarkdownLint({
    configuration: options.configuration,
    fix: options.fix === true,
    roots: [root],
    workspaceRoot: context.root,
  });

  process.stdout.write(`${result.stdout}${result.stderr}`);

  return { success: result.status === 0 };
}
