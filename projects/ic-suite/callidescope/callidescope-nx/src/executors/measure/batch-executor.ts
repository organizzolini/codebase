// 🛠️ Utilities

import {
  resolveMeasureTaskService,
  resolvePluginService,
} from "../../plugin-context.utilities";

import type {
  MeasureBatchExecutorArguments,
  MeasureBatchTaskResult,
  MeasureExecutorOptions,
} from "../../modules/measure-task/measure-task.types";
import type {
  RunCheckBatchTask,
  RunTraceResult,
} from "../../modules/plugin/plugin.types";
import type { ExecutorContext } from "@nx/devkit";

/** One task: one to check with the others, or one already answered. */
type ResolvedTask =
  | { answer: MeasureBatchTaskResult; taskId: string }
  | { configurationPath: string; task: RunCheckBatchTask; taskId: string };

/**
 * Checks every task Nx batched from one shared trace, judging each task by its own
 * project's findings.
 */
export default async function measureBatchExecutor(
  ...[taskGraph, options, overrides, context]: MeasureBatchExecutorArguments
): Promise<Record<string, MeasureBatchTaskResult>> {
  const tasks = Object.entries(taskGraph.tasks).map(([taskId, task]) => ({
    context,
    options: options[taskId] ?? overrides,
    projectName: task.target.project,
    taskId,
  }));
  const checks = await checkTasks(
    tasks.filter((task) => task.options.write !== true),
    context.root,
  );
  const writes = await writeTasks(
    tasks.filter((task) => task.options.write === true),
  );

  return { ...checks, ...writes };
}

/** Judges every checking task from one trace for each configuration. */
async function checkTasks(
  tasks: readonly Parameters<typeof resolveTask>[0][],
  workspaceRoot: string,
): Promise<Record<string, MeasureBatchTaskResult>> {
  const resolved = await Promise.all(
    tasks.map(async (task) => await resolveTask(task)),
  );
  const results: Record<string, MeasureBatchTaskResult> = {};
  const announcedTasks = new Set<string>();
  const byConfiguration = new Map<string, RunCheckBatchTask[]>();

  for (const entry of resolved) {
    if ("answer" in entry) {
      results[entry.taskId] = entry.answer;
      announcedTasks.add(entry.taskId);
      continue;
    }

    byConfiguration.set(entry.configurationPath, [
      ...(byConfiguration.get(entry.configurationPath) ?? []),
      entry.task,
    ]);
  }

  const pluginService = await resolvePluginService();

  for (const [configurationPath, batch] of byConfiguration) {
    const verdicts = await pluginService.runCheckBatch({
      configurationPath,
      tasks: batch,
      workspaceRoot,
    });

    recordVerdicts(results, announcedTasks, verdicts);
  }

  printNotices(results, announcedTasks);

  return results;
}

/**
 * Prints what Nx leaves out of a passing batch: a check with nothing to measure, and
 * unresolved paths.
 */
function printNotices(
  results: Record<string, MeasureBatchTaskResult>,
  announcedTasks: ReadonlySet<string>,
): void {
  for (const [taskId, result] of Object.entries(results)) {
    if (!result.success || announcedTasks.has(taskId)) {
      process.stdout.write(`\n> ${taskId}\n${result.terminalOutput}\n`);
    }
  }
}

/** The result a task that threw earns. */
function readFailure(error: unknown): MeasureBatchTaskResult {
  return {
    success: false,
    terminalOutput: error instanceof Error ? error.message : String(error),
  };
}

/** Retains each verdict and identifies unresolved paths that need printing. */
function recordVerdicts(
  results: Record<string, MeasureBatchTaskResult>,
  announcedTasks: Set<string>,
  verdicts: Record<string, RunTraceResult>,
): void {
  for (const [taskId, verdict] of Object.entries(verdicts)) {
    results[taskId] = { success: verdict.ok, terminalOutput: verdict.report };
    if (verdict.hasUnresolvedRender === true) {
      announcedTasks.add(taskId);
    }
  }
}

/**
 * Resolves one task's scope, or the failed result it earns; a refusal fails that task alone.
 */
async function resolveTask(args: {
  context: ExecutorContext;
  options: MeasureExecutorOptions;
  projectName: string;
  taskId: string;
}): Promise<ResolvedTask> {
  try {
    const measureTaskService = await resolveMeasureTaskService();
    const selection = await measureTaskService.selectCheck({
      context: { ...args.context, projectName: args.projectName },
      options: args.options,
    });

    if ("answer" in selection) {
      return { answer: selection.answer, taskId: args.taskId };
    }

    const { configurationPath, ...check } = selection;

    return {
      configurationPath,
      task: { ...check, id: args.taskId },
      taskId: args.taskId,
    };
  } catch (error) {
    return { answer: readFailure(error), taskId: args.taskId };
  }
}

/** Writes one task at a time, since each traces and writes files, failing each alone. */
async function writeTasks(
  tasks: readonly {
    context: ExecutorContext;
    options: MeasureExecutorOptions;
    projectName: string;
    taskId: string;
  }[],
): Promise<Record<string, MeasureBatchTaskResult>> {
  const results: Record<string, MeasureBatchTaskResult> = {};

  const measureTaskService = await resolveMeasureTaskService();

  for (const { context, options, projectName, taskId } of tasks) {
    let result: MeasureBatchTaskResult;

    try {
      result = await measureTaskService.publishReports({
        context: { ...context, projectName },
        options,
      });
    } catch (error) {
      result = readFailure(error);
    }

    results[taskId] = result;
    // What it found is always printed, as Nx replays no batch output.
    process.stdout.write(`\n> ${taskId}\n${result.terminalOutput}\n`);
  }

  return results;
}
