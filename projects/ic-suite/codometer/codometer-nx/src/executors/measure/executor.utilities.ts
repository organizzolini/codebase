import path from "node:path";

import { CommandOptionRemovedError } from "../../modules/options/options.constants";

import type {
  BatchedTask,
  MeasureBatchExecutorArguments,
  MeasureBatchTaskResult,
  MeasureExecutorContext,
  MeasureExecutorOptions,
  MeasurementGroup,
} from "./executor.types";
import type { RunService } from "@codometer/core";

// 🌎 Public Functions

/** Whether two tasks ask for the same measurement, so one run can serve both. */
export function describeOptions(options: MeasureExecutorOptions): string {
  return JSON.stringify([
    options.config,
    options.check ?? null,
    options.outputJson === true,
    options.outputMarkdown === true,
  ]);
}

/**
 * Groups batch tasks that ask for the same measurement. A task whose project is
 * unknown fails alone.
 */
export function groupTasks(
  ...[taskGraph, options, overrides, context]: MeasureBatchExecutorArguments
): {
  failures: Record<string, MeasureBatchTaskResult>;
  groups: MeasurementGroup[];
} {
  const failures: Record<string, MeasureBatchTaskResult> = {};
  const groups = new Map<string, MeasurementGroup>();

  for (const [id, task] of Object.entries(taskGraph.tasks)) {
    const root = context.projectGraph.nodes[task.target.project]?.data.root;
    const taskOptions = options[id] ?? overrides;

    refuseRemovedCommand(taskOptions);

    if (root === undefined) {
      failures[id] = {
        success: false,
        terminalOutput: `The project graph has no project named ${task.target.project}.`,
      };
      continue;
    }

    const key = describeOptions(taskOptions);
    const group = groups.get(key) ?? { options: taskOptions, tasks: [] };

    groups.set(key, { ...group, tasks: [...group.tasks, { id, root }] });
  }

  return { failures, groups: [...groups.values()] };
}

/** Measures one task in this process, from its project's directory. A refused or thrown run fails it. */
export async function measureTask(args: {
  options: MeasureExecutorOptions;
  runService: RunService;
  task: BatchedTask;
  workspaceRoot: string;
}): Promise<MeasureBatchTaskResult> {
  const directory = path.join(args.workspaceRoot, args.task.root);
  const { check, config, outputJson, outputMarkdown } = args.options;

  try {
    const start = await args.runService.planMeasurement(
      {
        check,
        config: path.resolve(directory, config),
        outputJson: outputJson === true ? true : undefined,
        outputMarkdown: outputMarkdown === true ? true : undefined,
      },
      directory,
    );

    if (start.plan === undefined) {
      return {
        success: false,
        terminalOutput:
          start.rejection.kind === "configuration"
            ? start.rejection.reason
            : start.rejection.reasons.join("\n"),
      };
    }

    const run = args.runService.runMeasurement(start.plan, directory);

    return { success: !run.failed, terminalOutput: run.report };
  } catch (error) {
    return {
      success: false,
      terminalOutput: error instanceof Error ? error.message : String(error),
    };
  }
}

/** The context's project as a task, refusing no project, an unknown one, or the removed `command`. */
export function resolveTask(args: {
  context: MeasureExecutorContext;
  options: MeasureExecutorOptions;
}): BatchedTask {
  refuseRemovedCommand(args.options);

  const id = args.context.projectName;

  if (id === undefined) {
    throw new Error(
      "The codometer measure executor must be run against a project.",
    );
  }

  const project = args.context.projectsConfigurations.projects[id];

  if (project === undefined) {
    throw new Error(`Unknown project: ${id}.`);
  }

  return { id, root: project.root };
}

// 🔏 Private Functions

/**
 * Refuses options that still set the removed `command`, which named the
 * process this plugin no longer starts.
 */
function refuseRemovedCommand(options: object): void {
  if ("command" in options && options.command !== undefined) {
    throw new CommandOptionRemovedError();
  }
}
