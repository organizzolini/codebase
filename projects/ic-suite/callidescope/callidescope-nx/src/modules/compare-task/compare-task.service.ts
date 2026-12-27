import {
  BranchComparisonService,
  NOTHING_CHANGED,
  NothingComparedError,
} from "@callidescope/core";
import { ComparisonReportService } from "@callidescope/output";
import { Injectable } from "@nestjs/common";

import { ComparisonDeliveryService } from "@codebase/processes";

import { OptionsService } from "../options/options.service";
import { NO_AFFECTED_PROJECTS } from "../plugin/plugin.constants";

import { AffectedProjectsService } from "./modules/affected-projects/affected-projects.service";

import type {
  CompareTaskArguments,
  ComparisonSelection,
} from "./compare-task.types";
import type { CallidescopeComparison } from "@callidescope/interface";

/** Compares what one run of the compare executor selects, and delivers the report. */
@Injectable()
export class CompareTaskService {
  // 🏗 Dependency Injection

  constructor(
    private readonly affectedProjectsService: AffectedProjectsService,
    private readonly branchComparisonService: BranchComparisonService,
    private readonly comparisonDeliveryService: ComparisonDeliveryService,
    private readonly comparisonReportService: ComparisonReportService,
    private readonly optionsService: OptionsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * How the selected directories' call stacks changed, or nothing when a workspace's run
   * finds no project to compare.
   */
  private async compareSelection(
    selection: ComparisonSelection,
    workingDirectory: string,
  ): Promise<CallidescopeComparison | undefined> {
    const { directories, optionalDirectories } = selection;

    // No directory would read as every directory.
    if (directories.length === 0 && !optionalDirectories?.length) {
      return undefined;
    }

    try {
      return await this.branchComparisonService.compareReferences({
        ...selection,
        workingDirectory,
      });
    } catch (error: unknown) {
      if (error instanceof NothingComparedError && optionalDirectories) {
        return undefined;
      }

      throw error;
    }
  }

  /** What one run compares: its target's project, or every affected one. */
  private async selectComparison(
    args: CompareTaskArguments,
  ): Promise<ComparisonSelection> {
    const { context, options } = args;
    const { projectDirectory } = options;
    const configurationPath = this.optionsService.readConfiguration(
      options.configuration,
    );
    const named = options.base ?? context.nxJsonConfiguration.defaultBase;
    const base = named === undefined ? undefined : String(named);
    const head = options.head === undefined ? undefined : String(options.head);

    if (projectDirectory !== undefined) {
      return {
        base,
        configurationPath,
        directories: [projectDirectory],
        head,
      };
    }

    const affected = await this.affectedProjectsService.list({
      base,
      configurationPath,
      head,
      // The target every covered project has, under whatever name.
      target: String(context.targetName),
      workspaceRoot: context.root,
    });

    return { ...affected, configurationPath, head };
  }

  // 🌎 Public Methods

  /** Reports the comparison of one `compare` run. It passes whatever changed. */
  public async runExecutor(
    args: CompareTaskArguments,
  ): Promise<{ success: boolean }> {
    const destination = this.comparisonDeliveryService.readDestination(
      args.options,
    );
    const comparison = await this.compareSelection(
      await this.selectComparison(args),
      args.context.root,
    );

    if (comparison === undefined) {
      process.stdout.write(NO_AFFECTED_PROJECTS);
      await this.comparisonDeliveryService.deliverNothing(destination);
    } else {
      await this.comparisonDeliveryService.deliver({
        destination,
        markdown: this.comparisonReportService.render({
          comparison,
          maximumCharacters: destination.maximumCharacters,
        }),
        nothingChanged: NOTHING_CHANGED,
      });
    }

    return { success: true };
  }
}
