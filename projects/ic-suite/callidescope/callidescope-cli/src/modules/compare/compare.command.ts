import { BranchComparisonService, NOTHING_CHANGED } from "@callidescope/core";
import { ConfigurationService } from "@callidescope/input";
import { ComparisonReportService } from "@callidescope/output";
import { Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { LoggerService } from "@codebase/observability";
import { ComparisonDeliveryService } from "@codebase/processes";

import { NO_DIRECTORIES } from "../measure/measure.constants";

import type { CompareCommandOptions } from "./compare.types";

/**
 * CLI entry point that reports how the call stacks changed between two refs.
 * It passes whatever changed, and fails only when it could not compare.
 */
@Command({
  description: "Report how the call stacks changed since a base ref",
  name: "compare",
})
@Injectable()
export class CompareCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly branchComparisonService: BranchComparisonService,
    private readonly comparisonDeliveryService: ComparisonDeliveryService,
    private readonly comparisonReportService: ComparisonReportService,
    private readonly configurationService: ConfigurationService,
    private readonly logger: LoggerService,
  ) {
    super();
    this.logger.setContext(CompareCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Refuses what would compare something other than what was asked. */
  private refuseRequest(
    passedParameters: readonly string[],
    options: CompareCommandOptions,
  ): void {
    const [unexpected] = passedParameters;

    if (unexpected !== undefined) {
      throw new Error(
        `compare takes no arguments, so ${unexpected} is refused. Name the ref with --base.`,
      );
    }

    // `-d ""` splits to no names, which would compare every project.
    if (options.directories?.length === 0) {
      throw new Error(NO_DIRECTORIES);
    }
  }

  // 🌎 Public Methods

  /** Parses the ref the branch left; kept when empty, to be refused. */
  @Option({
    description:
      "Compare with the point where the branch left this ref: origin's default branch, else main, by default",
    flags: "--base <ref>",
  })
  public parseBase(value: string): string {
    return value;
  }

  /** Parses `--config`, which every command that loads a configuration requires. */
  @Option({
    description:
      "Path to the workspace callidescope configuration file (required)",
    flags: "--config <path>",
    required: true,
  })
  public parseConfig(value: string | undefined): string {
    return this.configurationService.requireConfigurationPath(
      value,
      "--config",
    );
  }

  /** Parses `--directories`, a comma-separated list of project directories. */
  @Option({
    description: "Comma-separated project directories to compare",
    flags: "-d, --directories <directories>",
  })
  public parseDirectories(value: string | undefined): string[] {
    return this.configurationService.parseCommaDelimitedOption(value);
  }

  /** Parses the ref compared in place of the working tree. */
  @Option({
    description: "Compare this ref instead of the working tree",
    flags: "--head <ref>",
  })
  public parseHead(value: string): string {
    return value;
  }

  /** Parses the most characters the report may hold, read when it runs. */
  @Option({
    description: "Most characters the report may hold",
    flags: "--maximum-characters <n>",
  })
  public parseMaximumCharacters(value: string): string {
    return value;
  }

  /** Parses the file the report is written to. */
  @Option({
    description: "File to write the report to, in place of standard output",
    flags: "--output [file]",
  })
  public parseOutput(value: string | undefined): string | undefined {
    return this.configurationService.parseOptionalOption(value);
  }

  /** Compares the two refs, then prints the report or writes it. */
  public async run(
    passedParameters: string[],
    options: CompareCommandOptions,
  ): Promise<void> {
    try {
      this.refuseRequest(passedParameters, options);

      const destination = this.comparisonDeliveryService.readDestination({
        maximumCharacters: options.maximumCharacters,
        // A bare `--output` arrives as `true`, and names no file.
        output: typeof options.output === "string" ? options.output : undefined,
      });
      const comparison = await this.branchComparisonService.compareReferences({
        base: options.base,
        configurationPath: options.config,
        directories: options.directories ?? [],
        head: options.head,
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
      this.logger.error("🔬 Failed to compare the call stacks", undefined, {
        reason: error instanceof Error ? error.message : String(error),
      });
      process.exitCode = 1;
    }
  }
}
