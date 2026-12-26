import { Injectable } from "@nestjs/common";

import { OptionsService } from "../options/options.service";
import { PublishService } from "../plugin/modules/publish/publish.service";
import {
  EMPTY_SCOPE_REPORT,
  NOT_COVERED_REPORT,
} from "../plugin/plugin.constants";
import { PluginService } from "../plugin/plugin.service";
import { ScopeService } from "../scope/scope.service";

import type { MeasureExecutorOptions } from "../../executors/measure/executor.types";
import type { RunTraceResult } from "../plugin/plugin.types";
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

  // 🌎 Public Methods

  /** Whether the run names no project of its own to read. */
  public namesNoProject(options: MeasureExecutorOptions): boolean {
    return (
      this.optionsService.readStringList(options.projects).length === 0 &&
      this.optionsService.readStringList(options.tags).length === 0
    );
  }

  /**
   * Writes one task's reports: every project's for the workspace's own target, unless projects are named.
   */
  public async publishReports(args: {
    context: ExecutorContext;
    options: MeasureExecutorOptions;
  }): Promise<RunTraceResult> {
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
      return { ok: true, report: "" };
    }

    return this.publishService.publish({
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
  }

  /** Fails a run whose call stacks break their limits, or writes its reports, printing either. */
  public async runExecutor(args: {
    context: ExecutorContext;
    options: MeasureExecutorOptions;
  }): Promise<{ success: boolean }> {
    const { context, options } = args;

    if (options.write === true) {
      const written = await this.publishReports(args);

      process.stdout.write(`${written.report}\n`);

      return { success: written.ok };
    }

    if (options.covered === false && this.namesNoProject(options)) {
      process.stdout.write(`${NOT_COVERED_REPORT}\n`);

      return { success: true };
    }

    const scope = await this.scopeService.resolveScope({
      context,
      label: "measure",
      options,
    });

    // With nothing to trace there is no verdict, so this records a failure rather than a pass.
    // A green task here would call the project clean without having read it.
    if (scope.directories.length === 0) {
      process.stdout.write(`${EMPTY_SCOPE_REPORT}\n`);

      return { success: false };
    }

    const result = await this.pluginService.runCheck({
      configurationPath: this.optionsService.readConfiguration(
        options.configuration,
      ),
      directories: scope.directories,
      judgedProjectNames: scope.selectedDirectories,
      workspaceRoot: context.root,
    });

    // The findings are the executor's product rather than a log line, so they go to stdout
    // verbatim, passed or not: a report saying nothing was found tells a green check from one
    // that never ran.
    process.stdout.write(`${result.report}\n`);

    return { success: result.ok };
  }
}
