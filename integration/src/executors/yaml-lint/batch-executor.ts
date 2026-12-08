// 🛠️ Utilities

import { DEFAULT_UV_PROJECT } from "./yaml-lint.constants";
import { runYamlLint } from "./yaml-lint.runner";
import { chargedRoots } from "./yaml-lint.utilities";

import type {
  BatchedTask,
  YamlLintBatchExecutorArguments,
  YamlLintTaskResult,
} from "./yaml-lint.types";

/** Grouping key for one batch invocation of yamllint. */
interface GroupKey {
  readonly configuration: string;
  readonly project: string;
}

/**
 * Judges the yaml-lint tasks Nx batched, with one yamllint run per configuration.
 * Each task passes, fails and caches by itself.
 */
export default async function yamlLintBatchExecutor(
  ...[taskGraph, options, overrides, context]: YamlLintBatchExecutorArguments
): Promise<Record<string, YamlLintTaskResult>> {
  const results: Record<string, YamlLintTaskResult> = {};
  const groups = new Map<string, { key: GroupKey; tasks: BatchedTask[] }>();

  for (const [id, task] of Object.entries(taskGraph.tasks)) {
    const taskOptions = options[id] ?? overrides;
    const root = context.projectGraph.nodes[task.target.project]?.data.root;

    if (root === undefined) {
      results[id] = {
        success: false,
        terminalOutput: `The project graph has no project named ${task.target.project}.`,
      };
    } else {
      addTask(groups, taskOptions, { id, root });
    }
  }

  for (const { key, tasks } of groups.values()) {
    Object.assign(
      results,
      await judgeGroup({ ...key, tasks, workspaceRoot: context.root }),
    );
  }

  printFailures(results);

  return results;
}

/** Inserts one task into its `(project, configuration)` batch group. */
function addTask(
  groups: Map<string, { key: GroupKey; tasks: BatchedTask[] }>,
  taskOptions: { configuration: string; project?: string | undefined },
  task: BatchedTask,
): void {
  const key: GroupKey = {
    configuration: taskOptions.configuration,
    project: taskOptions.project ?? DEFAULT_UV_PROJECT,
  };
  const idKey = `${key.project}\0${key.configuration}`;
  const existing = groups.get(idKey);

  groups.set(idKey, {
    key,
    tasks: [...(existing?.tasks ?? []), task],
  });
}

/**
 * Reruns a failed project alone for yamllint's own printed report.
 * A batch that found an error stays failed even if the rerun passes.
 */
async function explain(args: {
  configuration: string;
  project: string;
  task: BatchedTask;
  workspaceRoot: string;
}): Promise<YamlLintTaskResult> {
  const alone = await runYamlLint({
    configuration: args.configuration,
    format: "standard",
    project: args.project,
    roots: [args.task.root],
    workspaceRoot: args.workspaceRoot,
  });
  const printed = `${alone.stdout}${alone.stderr}`.trim();

  return {
    success: false,
    terminalOutput:
      alone.status === 0
        ? `${args.task.id}: yamllint found an error under this project in a batch that a run of its own did not reproduce.\n${printed}`.trim()
        : printed,
  };
}

/**
 * Judges one configuration's tasks from one yamllint run. A clean exit passes
 * all; a task fails for an error finding under its own root.
 */
async function judgeGroup(args: {
  configuration: string;
  project: string;
  tasks: readonly BatchedTask[];
  workspaceRoot: string;
}): Promise<Record<string, YamlLintTaskResult>> {
  const captured = await runYamlLint({
    configuration: args.configuration,
    format: "parsable",
    project: args.project,
    roots: args.tasks.map((task) => task.root),
    workspaceRoot: args.workspaceRoot,
  });
  const output = `${captured.stdout}${captured.stderr}`;
  const charged = chargedRoots(
    output,
    args.tasks.map((task) => task.root),
  );
  const results: Record<string, YamlLintTaskResult> = {};

  for (const task of args.tasks) {
    if (captured.status === 0) {
      results[task.id] = { success: true, terminalOutput: "" };
    } else if (charged.size === 0) {
      results[task.id] = {
        success: false,
        terminalOutput:
          `yamllint exited ${String(captured.status)} but charged no error finding to a project judged here.\n${output}`.trim(),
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
function printFailures(results: Record<string, YamlLintTaskResult>): void {
  for (const [id, result] of Object.entries(results)) {
    if (!result.success) {
      process.stdout.write(`\n> nx run ${id}\n\n${result.terminalOutput}\n`);
    }
  }
}
