// 🛠️ Utilities

import { RunService } from "@codependix/core";

import { BatchService } from "../../modules/batch/batch.service";
import { GateService } from "../../modules/gate/gate.service";
import { openRunContext } from "../../modules/plugin/plugin-context.utilities";
import { PluginService } from "../../modules/plugin/plugin.service";

import type {
  PlannedBatch,
  RunGateBatchTask,
} from "../../modules/batch/batch.types";
import type { GateOptions, GateVerdict } from "../../modules/gate/gate.types";
import type { ExecutorContext, TaskGraph } from "@nx/devkit";

/** The four arguments Nx passes a batch executor, in order. */
type GateBatchExecutorArguments = [
  taskGraph: TaskGraph,
  options: Record<string, GateOptions>,
  overrides: GateOptions,
  context: ExecutorContext,
];

/** What resolving one task's configuration came to: a task, or its failure. */
type ResolvedTask = { failure: GateVerdict } | { task: RunGateBatchTask };

/**
 * Judges every batched measure task from as few runs as possible, all in this process.
 * Each task still passes, fails and is cached alone.
 */
export default async function measureBatchExecutor(
  ...args: GateBatchExecutorArguments
): Promise<Record<string, GateVerdict>> {
  const runContext = await openRunContext();
  const results: Record<string, GateVerdict> = {};

  try {
    const batchService = runContext.get(BatchService);
    const { runs, settled } = planBatch({
      arguments: args,
      batchService,
      gateService: runContext.get(GateService),
      pluginService: runContext.get(PluginService),
    });

    Object.assign(results, settled);

    // The run is called from here, not through a helper: every frame between
    // this and the analysis deepens the call stack the gate measures.
    for (const planned of runs) {
      Object.assign(
        results,
        batchService.settleRun({
          planned,
          run: await runContext
            .get(RunService)
            .measureWorkspace(planned.options, args[3].root),
        }),
      );
    }
  } finally {
    await runContext.close();
  }

  printOutput(results);

  return results;
}

/**
 * Plans the runs that judge a batch. A task whose configuration cannot be resolved fails alone,
 * costing its peers nothing.
 */
function planBatch(args: {
  arguments: GateBatchExecutorArguments;
  batchService: BatchService;
  gateService: GateService;
  pluginService: PluginService;
}): PlannedBatch {
  const [taskGraph, options, overrides, context] = args.arguments;
  const failures: Record<string, GateVerdict> = {};
  const tasks: RunGateBatchTask[] = [];

  for (const [id, task] of Object.entries(taskGraph.tasks)) {
    const resolved = resolveTask({
      batchService: args.batchService,
      cached:
        context.projectGraph.nodes[task.target.project]?.data.targets?.[
          task.target.target
        ]?.cache === true,
      id,
      options: options[id] ?? overrides,
      pluginService: args.pluginService,
      project: task.target.project,
      workspaceRoot: context.root,
    });

    if ("failure" in resolved) {
      failures[id] = resolved.failure;
    } else {
      tasks.push(resolved.task);
    }
  }

  const planned = args.batchService.planRuns({
    tasks,
    workspaceRoot: context.root,
  });

  return { runs: planned.runs, settled: { ...failures, ...planned.settled } };
}

/**
 * Prints what each task found or could not judge under its id, since Nx does not print batch output.
 */
function printOutput(results: Record<string, GateVerdict>): void {
  for (const [taskId, result] of Object.entries(results)) {
    if (result.terminalOutput !== "") {
      process.stdout.write(`\n> ${taskId}\n${result.terminalOutput}\n`);
    }
  }
}

/**
 * Resolves one task's configuration path, or the failure that earns it.
 */
function resolveTask(args: {
  batchService: BatchService;
  cached: boolean;
  id: string;
  options: GateOptions;
  pluginService: PluginService;
  project: string;
  workspaceRoot: string;
}): ResolvedTask {
  try {
    return {
      task: {
        cached: args.cached,
        configurationPath: args.pluginService.resolveConfigurationPath({
          configuration: args.options.configuration,
          workspaceRoot: args.workspaceRoot,
        }),
        id: args.id,
        options: args.options,
        project: args.project,
      },
    };
  } catch (error) {
    return {
      failure: {
        success: false,
        terminalOutput: args.batchService.describeError(error),
      },
    };
  }
}
