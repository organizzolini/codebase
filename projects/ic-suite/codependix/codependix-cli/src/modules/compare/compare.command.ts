import { BranchComparisonService, NOTHING_CHANGED } from "@codependix/core";
import { ConfigurationService } from "@codependix/input";
import { ComparisonReportService } from "@codependix/output";
import { Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { LoggerService } from "@codebase/observability";
import { ComparisonDeliveryService } from "@codebase/processes";

import type { CompareCommandOptions } from "./compare.types";

/**
 * CLI entry point that reports how the dependencies changed between two refs.
 * It passes whatever changed, and fails only when it could not compare.
 */
@Command({
  description: "Report how the dependencies changed since a base ref",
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

  /** Refuses an argument, which would otherwise compare with the default base. */
  private refuseArguments([unexpected]: readonly string[]): void {
    if (unexpected !== undefined) {
      throw new Error(
        `compare takes no arguments, so ${unexpected} is refused. Name the ref with --base.`,
      );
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
    description: "Path to the codependix configuration file (required)",
    flags: "--config <config>",
    required: true,
  })
  public parseConfig(value: string | undefined): string {
    return this.configurationService.requireConfigurationPath(
      value,
      "`--config` flag",
    );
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

  /** Parses the projects compared; kept when empty, to be refused. */
  @Option({
    description:
      "Comma-separated project names or roots, as globs, to compare (default: every project)",
    flags: "--projects <projects>",
  })
  public parseProjects(value: string): string {
    return value;
  }

  /** Parses the tags whose projects are compared; kept when empty, to be refused. */
  @Option({
    description: "Comma-separated Nx tags whose projects to compare",
    flags: "--tags <tags>",
  })
  public parseTags(value: string): string {
    return value;
  }

  /** Compares the two refs, then prints the report or writes it. */
  public async run(
    passedParameters: string[],
    options: CompareCommandOptions,
  ): Promise<void> {
    try {
      this.refuseArguments(passedParameters);

      const destination = this.comparisonDeliveryService.readDestination({
        maximumCharacters: options.maximumCharacters,
        // A bare `--output` arrives as `true`, and names no file.
        output: typeof options.output === "string" ? options.output : undefined,
      });
      const comparison = await this.branchComparisonService.compareReferences({
        base: options.base,
        configurationPath: options.config,
        head: options.head,
        projects: options.projects,
        tags: options.tags,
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
      this.logger.error("🕸️ Failed to compare the dependencies", undefined, {
        reason: error instanceof Error ? error.message : String(error),
      });
      process.exitCode = 1;
    }
  }
}
