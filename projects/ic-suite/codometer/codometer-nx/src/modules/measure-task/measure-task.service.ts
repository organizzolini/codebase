import path from "node:path";

import { RunService } from "@codometer/core";
import { Injectable } from "@nestjs/common";

import { CommandOptionRemovedError } from "../options/options.constants";
import { WeighedFilesService } from "../weighed-files/weighed-files.service";

import type {
  BatchedTask,
  MeasureBatchExecutorArguments,
  MeasureBatchTaskResult,
  MeasureExecutorContext,
  MeasureExecutorOptions,
  MeasurementGroup,
  TaskGraph,
} from "./measure-task.types";

/** Turns the tasks Nx hands the measure executor into runs, and each run into its task's result. */
@Injectable()
export class MeasureTaskService {
  // 🏗 Dependency Injection

  constructor(
    private readonly runService: RunService,
    private readonly weighedFilesService: WeighedFilesService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Whether two tasks ask for the same measurement, so one run can serve both. */
  private describeOptions(options: MeasureExecutorOptions): string {
    return JSON.stringify([
      options.config,
      options.check ?? null,
      options.outputJson === true,
      options.outputMarkdown === true,
      options.skipBuildCheck === true,
    ]);
  }

  /** What every task a task waits for writes, however far before it. */
  private listOutputs(id: string, graph: TaskGraph | undefined): string[] {
    const idsBefore = (each: string): string[] =>
      (graph?.dependencies[each] ?? []).map((edge) =>
        typeof edge === "string" ? edge : edge.id,
      );
    const before = new Set(idsBefore(id));

    // A set hands over what is added while it is walked.
    for (const each of before) {
      for (const further of idsBefore(each)) before.add(further);
    }

    return [...before].flatMap((each) =>
      (graph?.tasks[each]?.outputs ?? []).filter(
        (output) => !output.startsWith("!"),
      ),
    );
  }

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
   * Groups batch tasks that ask for the same measurement. A task whose project is
   * unknown fails alone.
   */
  public groupTasks(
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

      this.refuseRemovedCommand(taskOptions);

      if (root === undefined) {
        failures[id] = {
          success: false,
          terminalOutput: `The project graph has no project named ${task.target.project}.`,
        };
        continue;
      }

      const key = this.describeOptions(taskOptions);
      const group = groups.get(key) ?? { options: taskOptions, tasks: [] };

      groups.set(key, {
        ...group,
        tasks: [
          ...group.tasks,
          { id, outputs: this.listOutputs(id, context.taskGraph), root },
        ],
      });
    }

    return { failures, groups: [...groups.values()] };
  }

  /** Measures one task in this process, from its project's directory. A refused or faulted run fails it. */
  public async measureTask(args: {
    options: MeasureExecutorOptions;
    task: BatchedTask;
    workspaceRoot: string;
  }): Promise<MeasureBatchTaskResult> {
    const directory = path.join(args.workspaceRoot, args.task.root);
    const { check, config, outputJson, outputMarkdown, skipBuildCheck } =
      args.options;

    try {
      if (check !== "limits" && skipBuildCheck !== true) {
        await this.weighedFilesService.checkBuilt({
          configurationPath: path.resolve(directory, config),
          outputs: args.task.outputs,
          projectRoot: args.task.root,
          workspaceRoot: args.workspaceRoot,
        });
      }

      const measured = await this.runService.measureDirectory(
        {
          check,
          config: path.resolve(directory, config),
          outputJson: outputJson === true ? true : undefined,
          outputMarkdown: outputMarkdown === true ? true : undefined,
        },
        directory,
      );

      return { success: !measured.failed, terminalOutput: measured.report };
    } catch (error) {
      return {
        success: false,
        terminalOutput: error instanceof Error ? error.message : String(error),
      };
    }
  }

  /** The context's project as a task, refusing no project, an unknown one, or the removed `command`. */
  public resolveTask(args: {
    context: MeasureExecutorContext;
    options: MeasureExecutorOptions;
  }): BatchedTask {
    this.refuseRemovedCommand(args.options);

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

    const { targetName, taskGraph } = args.context;
    const taskId = Object.entries(taskGraph?.tasks ?? {}).find(
      ([, { target }]) => target.project === id && target.target === targetName,
    )?.[0];

    return {
      id,
      outputs: taskId === undefined ? [] : this.listOutputs(taskId, taskGraph),
      root: project.root,
    };
  }
}
