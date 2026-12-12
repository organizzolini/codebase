// 🛠️ Utilities

import { runMarkdownLint } from "./markdown-lint.runner";
import { chargedRoots } from "./markdown-lint.utilities";

import type {
  BatchedTask,
  MarkdownLintBatchExecutorArguments,
  MarkdownLintExecutorOptions,
  MarkdownLintTaskResult,
} from "./markdown-lint.types";

/**
 * Judges the markdown-lint tasks Nx batched, with one markdownlint-cli2 run per configuration.
 * Each task passes, fails and caches by itself; fixes run alone.
 */
export default async function markdownLintBatchExecutor(
  ...[
    taskGraph,
    options,
    overrides,
    context,
  ]: MarkdownLintBatchExecutorArguments
): Promise<Record<string, MarkdownLintTaskResult>> {
  const results: Record<string, MarkdownLintTaskResult> = {};
  const groups = new Map<string, BatchedTask[]>();

  for (const [id, task] of Object.entries(taskGraph.tasks)) {
    const taskOptions = options[id] ?? overrides;
    const root = context.projectGraph.nodes[task.target.project]?.data.root;

    if (root === undefined) {
      results[id] = {
        success: false,
        terminalOutput: `The project graph has no project named ${task.target.project}.`,
      };
    } else if (taskOptions.fix === true) {
      results[id] = await runAlone({
        options: taskOptions,
        task: { id, root },
        workspaceRoot: context.root,
      });
    } else {
      groups.set(taskOptions.configuration, [
        ...(groups.get(taskOptions.configuration) ?? []),
        { id, root },
      ]);
    }
  }

  for (const [configuration, tasks] of groups) {
    Object.assign(
      results,
      await judgeGroup({ configuration, tasks, workspaceRoot: context.root }),
    );
  }

  printFailures(results);

  return results;
}

/**
 * Reruns a failed project alone for markdownlint-cli2's own printed report.
 * A batch that found an issue stays failed even if the rerun passes.
 */
async function explain(args: {
  configuration: string;
  task: BatchedTask;
  workspaceRoot: string;
}): Promise<MarkdownLintTaskResult> {
  const alone = await runMarkdownLint({
    configuration: args.configuration,
    fix: false,
    roots: [args.task.root],
    workspaceRoot: args.workspaceRoot,
  });
  const printed = `${alone.stdout}${alone.stderr}`.trim();

  return {
    success: false,
    terminalOutput:
      alone.status === 0
        ? `${args.task.id}: markdownlint-cli2 found an issue under this project in a batch that a run of its own did not reproduce.\n${printed}`.trim()
        : printed,
  };
}

/**
 * Judges one configuration's tasks from one markdownlint-cli2 run. A clean exit passes
 * all; a task fails for a finding under its own root.
 */
async function judgeGroup(args: {
  configuration: string;
  tasks: readonly BatchedTask[];
  workspaceRoot: string;
}): Promise<Record<string, MarkdownLintTaskResult>> {
  const captured = await runMarkdownLint({
    configuration: args.configuration,
    fix: false,
    roots: args.tasks.map((task) => task.root),
    workspaceRoot: args.workspaceRoot,
  });
  const output = `${captured.stdout}${captured.stderr}`;
  const charged = chargedRoots(
    output,
    args.tasks.map((task) => task.root),
  );
  const results: Record<string, MarkdownLintTaskResult> = {};

  for (const task of args.tasks) {
    if (captured.status === 0) {
      results[task.id] = { success: true, terminalOutput: "" };
    } else if (charged.size === 0) {
      results[task.id] = {
        success: false,
        terminalOutput:
          `markdownlint-cli2 exited ${String(captured.status)} but charged no finding to a project judged here.\n${output}`.trim(),
      };
    } else {
      results[task.id] = charged.has(task.root)
        ? await explain({ ...args, task })
        : { success: true, terminalOutput: "" };
    }
  }

  return results;
}

/**
 * Prints each failed task's output under its id. Nx stores batch output
 * but never prints it, so a failure would otherwise be silent.
 */
function printFailures(results: Record<string, MarkdownLintTaskResult>): void {
  for (const [id, result] of Object.entries(results)) {
    if (!result.success) {
      process.stdout.write(`\n> nx run ${id}\n\n${result.terminalOutput}\n`);
    }
  }
}

/** Runs one fixing task on its own and records what markdownlint-cli2 printed. */
async function runAlone(args: {
  options: MarkdownLintExecutorOptions;
  task: BatchedTask;
  workspaceRoot: string;
}): Promise<MarkdownLintTaskResult> {
  const result = await runMarkdownLint({
    configuration: args.options.configuration,
    fix: true,
    roots: [args.task.root],
    workspaceRoot: args.workspaceRoot,
  });

  return {
    success: result.status === 0,
    terminalOutput: `${result.stdout}${result.stderr}`.trim(),
  };
}
