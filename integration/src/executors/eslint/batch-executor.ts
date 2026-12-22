// 🛠️ Utilities

import {
  describeBoundaries,
  resolveEslintOptions,
  runEslintFix,
  runEslintPool,
} from "./eslint.utilities";

import type {
  BatchedEslintTask,
  EslintBatchExecutorArguments,
  EslintTaskResult,
} from "./eslint.types";

/**
 * Judges the ESLint tasks Nx batched, reusing a bounded pool of persistent
 * worker processes for checks; `--fix` tasks run alone.
 */
export default async function eslintBatchExecutor(
  ...[taskGraph, options, overrides, context]: EslintBatchExecutorArguments
): Promise<Record<string, EslintTaskResult>> {
  const results: Record<string, EslintTaskResult> = {};
  const batched: BatchedEslintTask[] = [];

  for (const [id, task] of Object.entries(taskGraph.tasks)) {
    const resolved = resolveEslintOptions(options[id] ?? overrides);
    const root = context.projectGraph.nodes[task.target.project]?.data.root;

    if (root === undefined) {
      results[id] = {
        success: false,
        terminalOutput: `The project graph has no project named ${task.target.project}.`,
      };
    } else if (resolved.fix) {
      results[id] = await runEslintFix({
        configuration: resolved.configuration,
        projectRoot: root,
        workspaceRoot: context.root,
      });
    } else {
      batched.push({
        boundaries: describeBoundaries(
          context.projectGraph,
          task.target.project,
        ),
        cache: resolved.cache,
        cacheLocation: resolved.cacheLocation,
        configuration: resolved.configuration,
        id,
        project: task.target.project,
        root,
      });
    }
  }

  Object.assign(
    results,
    await runEslintPool({ tasks: batched, workspaceRoot: context.root }),
  );

  printFailures(results);

  return results;
}

/**
 * Prints each failed task's output under its id. Nx stores batch output
 * but never prints it, so a failure would otherwise be silent.
 */
function printFailures(results: Record<string, EslintTaskResult>): void {
  for (const [id, result] of Object.entries(results)) {
    if (!result.success) {
      process.stdout.write(`\n> nx run ${id}\n\n${result.terminalOutput}\n`);
    }
  }
}
