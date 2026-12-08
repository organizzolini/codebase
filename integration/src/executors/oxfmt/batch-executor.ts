// 🛠️ Utilities

import { DEFAULT_IGNORE_PATH } from "./oxfmt.constants";
import { runOxfmt } from "./oxfmt.runner";
import { chargedRoots } from "./oxfmt.utilities";

import type {
  BatchedTask,
  OxfmtBatchExecutorArguments,
  OxfmtExecutorOptions,
  OxfmtTaskResult,
} from "./oxfmt.types";

/** Grouping key for one batched oxfmt invocation. */
interface GroupKey {
  readonly configuration: string;
  readonly ignorePath: string;
}

/** Judges batched oxfmt tasks in one invocation; writes run alone. */
export default async function oxfmtBatchExecutor(
  ...[taskGraph, options, overrides, context]: OxfmtBatchExecutorArguments
): Promise<Record<string, OxfmtTaskResult>> {
  const results: Record<string, OxfmtTaskResult> = {};
  const groups = new Map<string, { key: GroupKey; tasks: BatchedTask[] }>();

  for (const [id, task] of Object.entries(taskGraph.tasks)) {
    const taskOptions = options[id] ?? overrides;
    const root = context.projectGraph.nodes[task.target.project]?.data.root;

    if (root === undefined) {
      results[id] = {
        success: false,
        terminalOutput: `The project graph has no project named ${task.target.project}.`,
      };
    } else if (taskOptions.write === true) {
      results[id] = await runAlone({
        options: taskOptions,
        task: { id, root },
        workspaceRoot: context.root,
      });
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

/** Inserts one task into its `(configuration, ignorePath)` batch group. */
function addTask(
  groups: Map<string, { key: GroupKey; tasks: BatchedTask[] }>,
  taskOptions: OxfmtExecutorOptions,
  task: BatchedTask,
): void {
  const key: GroupKey = {
    configuration: taskOptions.configuration,
    ignorePath: taskOptions.ignorePath ?? DEFAULT_IGNORE_PATH,
  };
  const idKey = `${key.configuration}\0${key.ignorePath}`;
  const existing = groups.get(idKey);

  groups.set(idKey, {
    key,
    tasks: [...(existing?.tasks ?? []), task],
  });
}

/** Reruns a failed project alone for oxfmt's printed check report. */
async function explain(args: {
  configuration: string;
  ignorePath: string;
  task: BatchedTask;
  workspaceRoot: string;
}): Promise<OxfmtTaskResult> {
  const alone = await runOxfmt({
    configuration: args.configuration,
    ignorePath: args.ignorePath,
    mode: "check",
    roots: [args.task.root],
    workspaceRoot: args.workspaceRoot,
  });
  const printed = `${alone.stdout}${alone.stderr}`.trim();

  return {
    success: false,
    terminalOutput:
      alone.status === 0
        ? `${args.task.id}: oxfmt found an unformatted file under this project in a batch that a solo run did not reproduce.\n${printed}`.trim()
        : printed,
  };
}

/** Judges one configuration's tasks from one `oxfmt --list-different` run. */
async function judgeGroup(args: {
  configuration: string;
  ignorePath: string;
  tasks: readonly BatchedTask[];
  workspaceRoot: string;
}): Promise<Record<string, OxfmtTaskResult>> {
  const roots = args.tasks.map((task) => task.root);
  const captured = await runOxfmt({
    configuration: args.configuration,
    ignorePath: args.ignorePath,
    mode: "list-different",
    roots,
    workspaceRoot: args.workspaceRoot,
  });
  const charged = chargedRoots(captured.stdout, roots);
  const results: Record<string, OxfmtTaskResult> = {};

  for (const task of args.tasks) {
    if (captured.status === 0) {
      results[task.id] = { success: true, terminalOutput: "" };
    } else if (charged.size === 0) {
      results[task.id] = {
        success: false,
        terminalOutput:
          `oxfmt exited ${String(captured.status)} without naming a batched file.\n${captured.stdout}${captured.stderr}`.trim(),
      };
    } else {
      results[task.id] = charged.has(task.root)
        ? await explain({ ...args, task })
        : { success: true, terminalOutput: "" };
    }
  }

  return results;
}

/** Prints failed task output because Nx does not echo batched failures. */
function printFailures(results: Record<string, OxfmtTaskResult>): void {
  for (const [id, result] of Object.entries(results)) {
    if (!result.success) {
      process.stdout.write(`\n> nx run ${id}\n\n${result.terminalOutput}\n`);
    }
  }
}

/** Runs one writing task on its own. */
async function runAlone(args: {
  options: OxfmtExecutorOptions;
  task: BatchedTask;
  workspaceRoot: string;
}): Promise<OxfmtTaskResult> {
  const result = await runOxfmt({
    configuration: args.options.configuration,
    ignorePath: args.options.ignorePath ?? DEFAULT_IGNORE_PATH,
    mode: "write",
    roots: [args.task.root],
    workspaceRoot: args.workspaceRoot,
  });

  return {
    success: result.status === 0,
    terminalOutput: `${result.stdout}${result.stderr}`.trim(),
  };
}
