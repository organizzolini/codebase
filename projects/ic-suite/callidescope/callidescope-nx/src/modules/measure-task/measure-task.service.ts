import { Injectable } from "@nestjs/common";

import { OptionsService } from "../options/options.service";
import { PublishService } from "../plugin/modules/publish/publish.service";
import {
  EMPTY_SCOPE_REPORT,
  NOT_COVERED_REPORT,
} from "../plugin/plugin.constants";
import { PluginService } from "../plugin/plugin.service";
import { ScopeService } from "../scope/scope.service";

import type {
  CheckSelection,
  MeasureBatchTaskResult,
  MeasureExecutorOptions,
} from "./measure-task.types";
import type { ExecutorContext } from "@nx/devkit";

/** Checks what a measure task selects, or writes its reports. */
@Injectable()
export class MeasureTaskService {
  // 🏗 Dependency Injection

  constructor(
    private readonly optionsService: OptionsService,
    private readonly pluginService: PluginService,
    private readonly publishService: PublishService,
    private readonly scopeService: ScopeService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Traces one project's selection and judges it, unless it is already answered. */
  private async checkProject(args: {
    context: ExecutorContext;
    options: MeasureExecutorOptions;
  }): Promise<MeasureBatchTaskResult> {
    const selection = await this.selectCheck(args);

    if ("answer" in selection) {
      return selection.answer;
    }

    const result = await this.pluginService.runCheck({
      ...selection,
      workspaceRoot: args.context.root,
    });

    return { success: result.ok, terminalOutput: result.report };
  }

  /** Whether the run names no project of its own to read. */
  private namesNoProject(options: MeasureExecutorOptions): boolean {
    return (
      this.optionsService.readStringList(options.projects).length === 0 &&
      this.optionsService.readStringList(options.tags).length === 0
    );
  }

  // 🌎 Public Methods

  /**
   * Writes one task's reports: every project's for the workspace's own target, unless projects are named.
   */
  public async publishReports(args: {
    context: ExecutorContext;
    options: MeasureExecutorOptions;
  }): Promise<MeasureBatchTaskResult> {
    const { context, options } = args;
    const isWorkspace =
      options.workspace === true && this.namesNoProject(options);
    const scope = isWorkspace
      ? undefined
      : await this.scopeService.resolveScope({
          context,
          label: "measure",
          options,
        });

    // No directory would read as every directory.
    if (scope?.directories.length === 0) {
      return { success: true, terminalOutput: "" };
    }

    const written = await this.publishService.publish({
      configurationPath: this.optionsService.readConfiguration(
        options.configuration,
      ),
      scope:
        scope === undefined
          ? undefined
          : {
              directories: scope.directories,
              judgedProjectNames: scope.selectedDirectories,
            },
      workspaceRoot: context.root,
    });

    return { success: written.ok, terminalOutput: written.report };
  }

  /**
   * Fails a run whose call stacks break their limits, or writes its reports. What it found is
   * printed either way: it is the product, and tells a green check from one that never ran.
   */
  public async runExecutor(args: {
    context: ExecutorContext;
    options: MeasureExecutorOptions;
  }): Promise<{ success: boolean }> {
    const result =
      args.options.write === true
        ? await this.publishReports(args)
        : await this.checkProject(args);

    process.stdout.write(`${result.terminalOutput}\n`);

    return { success: result.success };
  }

  /**
   * What a check has to trace, or its answer already: an excluded project passes, and a
   * selection holding no directory fails, since nothing read is no pass.
   */
  public async selectCheck(args: {
    context: ExecutorContext;
    options: MeasureExecutorOptions;
  }): Promise<CheckSelection> {
    const { context, options } = args;
    const configurationPath = this.optionsService.readConfiguration(
      options.configuration,
    );

    if (this.namesNoProject(options)) {
      if (options.workspace === true) {
        return {
          configurationPath,
          directories: [],
          judgedProjectNames: undefined,
        };
      }

      if (options.covered === false) {
        return {
          answer: { success: true, terminalOutput: NOT_COVERED_REPORT },
        };
      }
    }

    const scope = await this.scopeService.resolveScope({
      context,
      label: "measure",
      options,
    });

    if (scope.directories.length === 0) {
      return {
        answer: { success: false, terminalOutput: EMPTY_SCOPE_REPORT },
      };
    }

    return {
      configurationPath,
      directories: scope.directories,
      judgedProjectNames: scope.selectedDirectories,
    };
  }
}
