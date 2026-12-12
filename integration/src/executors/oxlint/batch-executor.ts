// 🛠️ Utilities

import { DEFAULT_IGNORE_PATH } from "./oxlint.constants";
import { runOxlint } from "./oxlint.runner";
import { attributeDiagnostics } from "./oxlint.utilities";

import type {
  BatchedTask,
  OxlintBatchExecutorArguments,
  OxlintExecutorOptions,
  OxlintTaskResult,
} from "./oxlint.types";

/** Grouping key for one batched oxlint invocation. */
interface GroupKey {
  readonly configuration: string;
  readonly ignorePath: string;
  readonly write: boolean;
}

/** Judges batched oxlint tasks in one invocation, and writes each batch in one too. */
export default async function oxlintBatchExecutor(
  ...[taskGraph, options, overrides, context]: OxlintBatchExecutorArguments
): Promise<Record<string, OxlintTaskResult>> {
  const results: Record<string, OxlintTaskResult> = {};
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
    const group = { ...key, tasks, workspaceRoot: context.root };

    Object.assign(
      results,
      key.write ? await writeGroup(group) : await judgeGroup(group),
    );
  }

  printFailures(results);

  return results;
}

/** Inserts one task into its `(configuration, ignorePath)` batch group. */
function addTask(
  groups: Map<string, { key: GroupKey; tasks: BatchedTask[] }>,
  taskOptions: OxlintExecutorOptions,
  task: BatchedTask,
): void {
  const key: GroupKey = {
    configuration: taskOptions.configuration,
    ignorePath: taskOptions.ignorePath ?? DEFAULT_IGNORE_PATH,
    write: taskOptions.fix === true,
  };
  const idKey = `${key.configuration}\0${key.ignorePath}\0${String(key.write)}`;
  const existing = groups.get(idKey);

  groups.set(idKey, {
    key,
    tasks: [...(existing?.tasks ?? []), task],
  });
}

/** Reruns a failed project alone for oxlint's human-readable output. */
async function explain(args: {
  configuration: string;
  ignorePath: string;
  task: BatchedTask;
  workspaceRoot: string;
}): Promise<OxlintTaskResult> {
  const alone = await runOxlint({
    configuration: args.configuration,
    fix: false,
    format: "default",
    ignorePath: args.ignorePath,
    roots: [args.task.root],
    workspaceRoot: args.workspaceRoot,
  });
  const printed = `${alone.stdout}${alone.stderr}`.trim();

  return {
    success: false,
    terminalOutput:
      alone.status === 0
        ? `${args.task.id}: oxlint found an error under this project in a batch that a solo run did not reproduce.\n${printed}`.trim()
        : printed,
  };
}

/** Fails every task in a batch group when attribution cannot proceed. */
function failAll(
  tasks: readonly BatchedTask[],
  terminalOutput: string,
): Record<string, OxlintTaskResult> {
  return Object.fromEntries(
    tasks.map((task) => [task.id, { success: false, terminalOutput }]),
  );
}

/** Judges one configuration's tasks from one `oxlint -f json` run. */
async function judgeGroup(args: {
  configuration: string;
  ignorePath: string;
  tasks: readonly BatchedTask[];
  workspaceRoot: string;
}): Promise<Record<string, OxlintTaskResult>> {
  const roots = args.tasks.map((task) => task.root);
  const captured = await runOxlint({
    configuration: args.configuration,
    fix: false,
    format: "json",
    ignorePath: args.ignorePath,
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

  const attributed = attributeDiagnostics(captured.stdout, roots);

  if (
    attributed === undefined ||
    attributed.unattributed > 0 ||
    attributed.byRoot.size === 0
  ) {
    return failAll(
      args.tasks,
      `oxlint exited ${String(captured.status)} without attributing every error to a batched project.\n${captured.stdout}${captured.stderr}`.trim(),
    );
  }

  const results: Record<string, OxlintTaskResult> = {};

  for (const task of args.tasks) {
    results[task.id] =
      (attributed.byRoot.get(task.root) ?? 0) > 0
        ? await explain({ ...args, task })
        : { success: true, terminalOutput: "" };
  }

  return results;
}

/** Prints failed task output because Nx does not echo batched failures. */
function printFailures(results: Record<string, OxlintTaskResult>): void {
  for (const [id, result] of Object.entries(results)) {
    if (!result.success) {
      process.stdout.write(`\n> nx run ${id}\n\n${result.terminalOutput}\n`);
    }
  }
}

/** Runs one fixing task on its own. */
async function runAlone(args: {
  configuration: string;
  ignorePath: string;
  task: BatchedTask;
  workspaceRoot: string;
}): Promise<OxlintTaskResult> {
  const result = await runOxlint({
    configuration: args.configuration,
    fix: true,
    format: "default",
    ignorePath: args.ignorePath,
    roots: [args.task.root],
    workspaceRoot: args.workspaceRoot,
  });

  return {
    success: result.status === 0,
    terminalOutput: `${result.stdout}${result.stderr}`.trim(),
  };
}

/** Writes one configuration's tasks in one run, rerunning each alone only when it fails. */
async function writeGroup(args: {
  configuration: string;
  ignorePath: string;
  tasks: readonly BatchedTask[];
  workspaceRoot: string;
}): Promise<Record<string, OxlintTaskResult>> {
  const captured = await runOxlint({
    configuration: args.configuration,
    fix: true,
    format: "default",
    ignorePath: args.ignorePath,
    roots: args.tasks.map((task) => task.root),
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

  const results: Record<string, OxlintTaskResult> = {};

  for (const task of args.tasks) {
    results[task.id] = await runAlone({ ...args, task });
  }

  return results;
}
