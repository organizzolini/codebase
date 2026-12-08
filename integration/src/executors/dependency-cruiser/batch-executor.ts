// 🛠️ Utilities

import { runDependencyCruiser } from "./dependency-cruiser.runner";
import { attributeViolations } from "./dependency-cruiser.utilities";

import type {
  BatchedTask,
  DependencyCruiserBatchExecutorArguments,
  DependencyCruiserTaskResult,
} from "./dependency-cruiser.types";

/**
 * Judges the dependency-cruiser tasks Nx batched, with one depcruise run per configuration.
 * Each task passes, fails and caches by itself.
 */
export default async function dependencyCruiserBatchExecutor(
  ...[
    taskGraph,
    options,
    overrides,
    context,
  ]: DependencyCruiserBatchExecutorArguments
): Promise<Record<string, DependencyCruiserTaskResult>> {
  const results: Record<string, DependencyCruiserTaskResult> = {};
  const groups = new Map<string, BatchedTask[]>();

  for (const [id, task] of Object.entries(taskGraph.tasks)) {
    const { configuration } = options[id] ?? overrides;
    const root = context.projectGraph.nodes[task.target.project]?.data.root;

    if (root === undefined) {
      results[id] = {
        success: false,
        terminalOutput: `The project graph has no project named ${task.target.project}.`,
      };
    } else {
      groups.set(configuration, [
        ...(groups.get(configuration) ?? []),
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
 * Reruns a failed project alone for dependency-cruiser's own printed report.
 * A batch that found a violation stays failed even if the rerun passes.
 */
async function explain(args: {
  configuration: string;
  task: BatchedTask;
  workspaceRoot: string;
}): Promise<DependencyCruiserTaskResult> {
  const alone = await runDependencyCruiser({
    configuration: args.configuration,
    format: "native",
    roots: [args.task.root],
    workspaceRoot: args.workspaceRoot,
  });
  const printed = `${alone.stdout}${alone.stderr}`.trim();

  return {
    success: false,
    terminalOutput:
      alone.status === 0
        ? `${args.task.id}: dependency-cruiser found an error under this project in a batch that a run of its own did not reproduce.\n${printed}`.trim()
        : printed,
  };
}

/** A failed result for every task, for a run that gave no verdict at all. */
function failAll(
  tasks: readonly BatchedTask[],
  terminalOutput: string,
): Record<string, DependencyCruiserTaskResult> {
  return Object.fromEntries(
    tasks.map((task) => [task.id, { success: false, terminalOutput }]),
  );
}

/**
 * Judges one configuration's tasks from one dependency-cruiser run.
 * A clean exit passes all; a task fails only for an error under its own root.
 */
async function judgeGroup(args: {
  configuration: string;
  tasks: readonly BatchedTask[];
  workspaceRoot: string;
}): Promise<Record<string, DependencyCruiserTaskResult>> {
  const roots = args.tasks.map((task) => task.root);
  const captured = await runDependencyCruiser({
    configuration: args.configuration,
    format: "json",
    roots,
    workspaceRoot: args.workspaceRoot,
  });

  if (captured.status === 0) {
    return Object.fromEntries(
      args.tasks.map((task) => [
        task.id,
        { success: true, terminalOutput: "" },
      ]),
    );
  }

  const violations = attributeViolations(captured.stdout, roots);

  if (
    violations === undefined ||
    violations.unattributed > 0 ||
    violations.byRoot.size === 0
  ) {
    const output = `${captured.stdout}${captured.stderr}`.trim();

    return failAll(
      args.tasks,
      `dependency-cruiser exited ${String(captured.status)} without attributing every error to a batched project.\n${output}`.trim(),
    );
  }

  const results: Record<string, DependencyCruiserTaskResult> = {};

  for (const task of args.tasks) {
    results[task.id] =
      (violations.byRoot.get(task.root) ?? 0) > 0
        ? await explain({ ...args, task })
        : { success: true, terminalOutput: "" };
  }

  return results;
}

/**
 * Prints each failed task's output under its id. Nx stores batch output
 * but never prints it, so a failure would otherwise be silent.
 */
function printFailures(
  results: Record<string, DependencyCruiserTaskResult>,
): void {
  for (const [id, result] of Object.entries(results)) {
    if (!result.success) {
      process.stdout.write(`\n> nx run ${id}\n\n${result.terminalOutput}\n`);
    }
  }
}
