import { BranchComparisonService, NOTHING_CHANGED } from "@coinagerie/core";
import { ComparisonReportService } from "@coinagerie/output";
import { Injectable } from "@nestjs/common";

import { ComparisonDeliveryService } from "@codebase/processes";

import { NO_AFFECTED_PROJECTS } from "./modules/affected-projects/affected-projects.constants";
import { AffectedProjectsService } from "./modules/affected-projects/affected-projects.service";

import type { CompareTaskArguments } from "./compare-task.types";
import type { ComparisonDestination } from "@codebase/processes";
import type { CompareReferencesArguments } from "@coinagerie/core";

/** Compares what one run of the compare executor selects, and delivers the report. */
@Injectable()
export class CompareTaskService {
  // 🏗 Dependency Injection

  constructor(
    private readonly affectedProjectsService: AffectedProjectsService,
    private readonly branchComparisonService: BranchComparisonService,
    private readonly comparisonDeliveryService: ComparisonDeliveryService,
    private readonly comparisonReportService: ComparisonReportService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Compares the selection and delivers its report. */
  private async compareAndDeliver(args: {
    destination: ComparisonDestination;
    selection: CompareReferencesArguments;
  }): Promise<void> {
    const { destination, selection } = args;
    const comparison =
      await this.branchComparisonService.compareReferences(selection);

    await this.comparisonDeliveryService.deliver({
      destination,
      markdown: this.comparisonReportService.render({
        comparison,
        maximumCharacters: destination.maximumCharacters,
      }),
      nothingChanged: NOTHING_CHANGED,
    });
  }

  /** Says no project is affected, leaving any report file empty. */
  private async deliverNothing(
    destination: ComparisonDestination,
  ): Promise<void> {
    process.stdout.write(NO_AFFECTED_PROJECTS);
    await this.comparisonDeliveryService.deliverNothing(destination);
  }

  /**
   * What one run compares: its target's project, or every affected one, or nothing when the branch affects none.
   */
  private selectComparison(
    args: CompareTaskArguments,
  ): CompareReferencesArguments | undefined {
    const { context, options } = args;
    const { projectConfigurationPath, projectDirectory } = options;
    const named = options.base ?? context.nxJsonConfiguration.defaultBase;
    const base = named === undefined ? undefined : String(named);
    const head = options.head === undefined ? undefined : String(options.head);
    const compared = {
      head,
      projectConfigurationPath,
      workingDirectory: context.root,
    };

    if (projectDirectory !== undefined) {
      return { ...compared, base, directories: [projectDirectory] };
    }

    const affected = this.affectedProjectsService.list({
      base,
      head,
      projectConfigurationPath,
      // The target every covered project has, under whatever name.
      target: String(context.targetName),
      workspaceRoot: context.root,
    });
    const { directories, formerDirectories } = affected;

    // No folder would read as every folder.
    return directories.length + formerDirectories.length === 0
      ? undefined
      : {
          ...compared,
          base: affected.base,
          directories,
          formerDirectories,
        };
  }

  // 🌎 Public Methods

  /** Publishes what one run compares, or that there is nothing to. */
  public async runExecutor(args: CompareTaskArguments): Promise<void> {
    const destination = this.comparisonDeliveryService.readDestination({
      maximumCharacters: args.options.maximumCharacters,
      output: args.options.output,
    });
    const selection = this.selectComparison(args);

    await (selection === undefined
      ? this.deliverNothing(destination)
      : this.compareAndDeliver({ destination, selection }));
  }
}
