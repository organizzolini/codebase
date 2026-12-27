import { BranchComparisonService, NOTHING_CHANGED } from "@callidescope/core";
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

  /** Renders how the selected directories' call stacks changed. */
  private async renderSelection(args: {
    maximumCharacters: number | undefined;
    selection: ComparisonSelection;
    workingDirectory: string;
  }): Promise<string | undefined> {
    const comparison = await this.branchComparisonService.compareReferences({
      ...args.selection,
      workingDirectory: args.workingDirectory,
    });

    return this.comparisonReportService.render({
      comparison,
      maximumCharacters: args.maximumCharacters,
    });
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
    const selection = await this.selectComparison(args);

    // No directory would read as every directory.
    if (selection.directories.length === 0) {
      process.stdout.write(NO_AFFECTED_PROJECTS);
      await this.comparisonDeliveryService.deliverNothing(destination);
    } else {
      await this.comparisonDeliveryService.deliver({
        destination,
        markdown: await this.renderSelection({
          maximumCharacters: destination.maximumCharacters,
          selection,
          workingDirectory: args.context.root,
        }),
        nothingChanged: NOTHING_CHANGED,
      });
    }

    return { success: true };
  }
}
