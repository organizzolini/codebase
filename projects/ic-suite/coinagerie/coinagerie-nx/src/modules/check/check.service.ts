import { Injectable } from "@nestjs/common";

import { CommandOptionRemovedError } from "../options/options.constants";

import type {
  CheckBatchExecutorArguments,
  CheckBatchTaskResult,
  CheckExecutorContext,
  CheckExecutorOptions,
  CheckTask,
  CheckTaskGroup,
} from "./check.types";
import type { BatchVerdict } from "@coinagerie/core";

/** Turns the tasks Nx hands the check executor into runs, and each run's verdicts into task results. */
@Injectable()
export class CheckService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Refuses options that still set the removed `command`, which named the
   * process this plugin no longer starts.
   */
  private refuseRemovedCommand(options: object): void {
    if ("command" in options && options.command !== undefined) {
      throw new CommandOptionRemovedError();
    }
  }

  // 🌎 Public Methods

  /**
   * Groups batch tasks that share a configuration path and mode, so each group
   * shares one run. A task whose project is unknown fails alone.
   */
  public groupTasks(
    ...[taskGraph, options, overrides, context]: CheckBatchExecutorArguments
  ): {
    failures: Record<string, CheckBatchTaskResult>;
    groups: CheckTaskGroup[];
  } {
    const failures: Record<string, CheckBatchTaskResult> = {};
    const groups = new Map<string, CheckTaskGroup>();

    for (const [id, task] of Object.entries(taskGraph.tasks)) {
      const root = context.projectGraph.nodes[task.target.project]?.data.root;
      const taskOptions = options[id] ?? overrides;

      this.refuseRemovedCommand(taskOptions);

      if (root === undefined) {
        failures[id] = {
          success: false,
          terminalOutput: `Unknown project: ${task.target.project}.`,
        };
        continue;
      }

      const mode = taskOptions.write === true ? "write" : "check";
      const { projectConfigurationPath } = taskOptions;
      const key = `${mode}\0${projectConfigurationPath}`;
      const group = groups.get(key) ?? {
        mode,
        projectConfigurationPath,
        tasks: [],
      };

      group.tasks.push({ directory: root, id });
      groups.set(key, group);
    }

    return { failures, groups: [...groups.values()] };
  }

  /** The context's project as a task, refusing no project, an unknown one, or the removed `command`. */
  public resolveTask(args: {
    context: CheckExecutorContext;
    options: CheckExecutorOptions;
  }): CheckTask {
    this.refuseRemovedCommand(args.options);

    const id = args.context.projectName;

    if (id === undefined) {
      throw new Error(
        "The coinagerie check executor must be run against a project.",
      );
    }

    const project = args.context.projectsConfigurations.projects[id];

    if (project === undefined) {
      throw new Error(`Unknown project: ${id}.`);
    }

    return { directory: project.root, id };
  }

  /** Reads each task's result from its run's outcome. A failed run or a missing verdict never passes. */
  public settle(args: {
    outcome: BatchVerdict[] | Error;
    tasks: readonly CheckTask[];
  }): Record<string, CheckBatchTaskResult> {
    const results: Record<string, CheckBatchTaskResult> = {};

    for (const { directory, id } of args.tasks) {
      if (args.outcome instanceof Error) {
        results[id] = { success: false, terminalOutput: args.outcome.message };
        continue;
      }

      const verdict = args.outcome.find(
        (entry) => entry.directory === directory,
      );

      results[id] =
        verdict === undefined
          ? { success: false, terminalOutput: `No verdict for ${directory}.` }
          : { success: verdict.ok, terminalOutput: verdict.report };
    }

    return results;
  }
}
