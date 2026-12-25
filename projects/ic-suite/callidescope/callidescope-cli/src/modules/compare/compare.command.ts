import { writeFile } from "node:fs/promises";

import {
  BranchComparisonService,
  NOTHING_CHANGED,
  readComparisonReport,
  readMaximumCharacters,
  refuseComparisonOutput,
} from "@callidescope/core";
import { ConfigurationService } from "@callidescope/input";
import { ComparisonReportService } from "@callidescope/output";
import { Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { LoggerService } from "@codebase/observability";

import { refuseRequest } from "./compare.constants";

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

  // 🌎 Public Methods

  /** Parses the ref the branch left; kept when empty, to be refused. */
  @Option({
    description:
      "Compare with the point where the branch left this ref: main, else origin/main, by default",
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
      refuseRequest({ options, passedParameters });

      // A bare `--output` arrives as `true`, and names no file.
      const output =
        typeof options.output === "string" ? options.output : undefined;
      refuseComparisonOutput(output);

      const maximumCharacters = readMaximumCharacters(
        options.maximumCharacters,
      );
      const comparison = await this.branchComparisonService.compareReferences({
        base: options.base,
        configurationPath: options.config,
        directories: options.directories ?? [],
        head: options.head,
        workingDirectory: process.cwd(),
      });
      const markdown = this.comparisonReportService.render({
        comparison,
        maximumCharacters,
      });
      const report = readComparisonReport({ markdown, maximumCharacters });

      if (output === undefined) {
        process.stdout.write(report === "" ? NOTHING_CHANGED : report);
      } else {
        await writeFile(output, report, "utf8");
      }
    } catch (error: unknown) {
      this.logger.error("🔬 Failed to compare the call stacks", undefined, {
        reason: error instanceof Error ? error.message : String(error),
      });
      process.exitCode = 1;
    }
  }
}
