import { BranchComparisonService, NOTHING_CHANGED } from "@coinagerie/core";
import { ComparisonReportService } from "@coinagerie/output";
import { Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { LoggerService } from "@codebase/observability";
import { ComparisonDeliveryService } from "@codebase/processes";

import type { CompareCommandOptions } from "./compare.types";

/**
 * The `compare` command: reports how the vocabulary changed between two refs.
 * It passes whatever changed, and fails only when it could not compare.
 */
@Command({
  arguments: "[directories...]",
  description:
    "Report how the vocabulary of every project, or of each directory named, changed since a base ref",
  name: "compare",
})
@Injectable()
export class CompareCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly branchComparisonService: BranchComparisonService,
    private readonly comparisonDeliveryService: ComparisonDeliveryService,
    private readonly comparisonReportService: ComparisonReportService,
    private readonly logger: LoggerService,
  ) {
    super();
    this.logger.setContext(CompareCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Reads `--base`, the ref the branch left. */
  @Option({
    description:
      "Compare with the point where the branch left this ref: origin's default branch, else main, by default",
    flags: "--base <ref>",
  })
  public parseBase(value: string): string {
    return value;
  }

  /** Reads `--head`, the ref compared in place of the working tree. */
  @Option({
    description: "Compare this ref instead of the working tree",
    flags: "--head <ref>",
  })
  public parseHead(value: string): string {
    return value;
  }

  /** Reads `--maximum-characters`, checked when the command runs. */
  @Option({
    description: "Most characters the report may hold",
    flags: "--maximum-characters <n>",
  })
  public parseMaximumCharacters(value: string): string {
    return value;
  }

  /** Reads `--output`, the file the report is written to. */
  @Option({
    description: "File to write the report to, in place of standard output",
    flags: "--output [file]",
  })
  public parseOutput(value: string): string {
    return value;
  }

  /** Reads `--project-configuration-path`, where each project's configuration is. */
  @Option({
    description:
      "Required. Path to each project's coinagerie configuration, relative to the project directory; never searched for",
    flags: "--project-configuration-path <path>",
    required: true,
  })
  public parseProjectConfigurationPath(value: string): string {
    return value;
  }

  /** Compares the two refs, then prints the report or writes it. */
  public async run(
    directories: string[],
    options: CompareCommandOptions,
  ): Promise<void> {
    try {
      const destination = this.comparisonDeliveryService.readDestination({
        maximumCharacters: options.maximumCharacters,
        // A bare `--output` arrives as `true`, and names no file.
        output: typeof options.output === "string" ? options.output : undefined,
      });
      const comparison = await this.branchComparisonService.compareReferences({
        base: options.base,
        directories,
        head: options.head,
        projectConfigurationPath: options.projectConfigurationPath,
        workingDirectory: process.cwd(),
      });
      await this.comparisonDeliveryService.deliver({
        destination,
        markdown: this.comparisonReportService.render({
          comparison,
          maximumCharacters: destination.maximumCharacters,
        }),
        nothingChanged: NOTHING_CHANGED,
      });
    } catch (error: unknown) {
      this.logger.error("🪙 Failed to compare the vocabulary", undefined, {
        reason: error instanceof Error ? error.message : String(error),
      });
      process.exitCode = 1;
    }
  }
}
