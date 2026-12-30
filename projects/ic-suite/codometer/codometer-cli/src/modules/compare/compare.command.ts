import { ChangesService, ComparisonService, RunService } from "@codometer/core";
import { ConfigurationService } from "@codometer/input";
import { Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { LoggerService } from "@codebase/observability";

import type { CompareRunOptions } from "@codometer/core";

/**
 * CLI entry point for the pull request change report.
 *
 * Lists what a branch changed since its base. Posting the section is the
 * caller's job, keeping this command forge-independent.
 */
@Command({
  description: "Report what a branch changed since a base ref",
  name: "compare",
})
@Injectable()
export class CompareCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly configurationService: ConfigurationService,
    private readonly changesService: ChangesService,
    private readonly comparisonService: ComparisonService,
    private readonly runService: RunService,
    private readonly logger: LoggerService,
  ) {
    super();
    this.logger.setContext(CompareCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Parse the ref the branch left; kept when empty, to be refused. */
  @Option({
    description:
      "Compare with the point where the branch left this ref: origin's default branch, else main, by default",
    flags: "--base <ref>",
  })
  public parseBase(value: string): string {
    return value;
  }

  /** Parse the baseline directory holding a snapshot of the reports. */
  @Option({
    description: "Directory of saved reports to compare bundle sizes with",
    flags: "--baseline [baseline]",
  })
  public parseBaseline(value: unknown): string | undefined {
    return this.configurationService.parseOptionalOption(value);
  }

  /** Parse the run URL the baseline came from, linked from the summary. */
  @Option({
    description: "Run URL the baseline came from",
    flags: "--baseline-url [baselineUrl]",
  })
  public parseBaselineUrl(value: unknown): string | undefined {
    return this.configurationService.parseOptionalOption(value);
  }

  /** Parse the configuration that declares `changes`. */
  @Option({
    description: "Configuration that declares `changes`, required",
    flags: "--config <path>",
  })
  public parseConfig(value: string): string {
    return value;
  }

  /** Parse the directory the comparison runs in. */
  @Option({
    description: "Directory the comparison runs in",
    flags: "-d, --directory [directory]",
  })
  public parseDirectory(value: unknown): string {
    return this.configurationService.parseDirectoryOption(value);
  }

  /** Parse the ref compared in place of the working tree. */
  @Option({
    description:
      "Compare this ref, which should be the checked-out commit, instead of the working tree",
    flags: "--head <ref>",
  })
  public parseHead(value: string): string {
    return value;
  }

  /** Parse the markdown document the report is spliced into. */
  @Option({
    description: "Markdown document to splice the report into",
    flags: "--markdown [markdown]",
  })
  public parseMarkdown(value: unknown): string | undefined {
    return this.configurationService.parseOptionalOption(value);
  }

  /** Parse the most characters the section may hold. */
  @Option({
    description: "Most characters the section may hold, markers included",
    flags: "--maximum-characters <n>",
  })
  public parseMaximumCharacters(value: string): string {
    return value;
  }

  /** Parse the file the report is written to on its own. */
  @Option({
    description: "File to write the report to",
    flags: "--output [output]",
  })
  public parseOutput(value: unknown): string | undefined {
    return this.configurationService.parseOptionalOption(value);
  }

  /** Parse the pull request whose files the names link to. */
  @Option({
    description: "Link every name to its file in this pull request",
    flags: "--pull-request-url <url>",
  })
  public parsePullRequestUrl(value: unknown): string | undefined {
    return this.configurationService.parseOptionalOption(value);
  }

  /** Lists what changed since the base. `report` is called here to limit call depth. */
  async run(
    passedParameters: string[],
    options: CompareRunOptions,
  ): Promise<void> {
    try {
      const [unexpected] = passedParameters;

      // `compare HEAD~3` would otherwise compare with the default base and pass.
      if (unexpected !== undefined) {
        throw new Error(
          `compare takes no arguments, so ${unexpected} is refused. Name the ref with --base.`,
        );
      }

      const { report, types } = await this.changesService.report(
        this.comparisonService.readArguments(options),
      );

      this.logger.info("⏲️ Compared the branch with its base", undefined, {
        failures: report.failures.length,
        items: report.items.length,
      });

      await this.runService.emitChanges(options, report, types);
    } catch (error: unknown) {
      this.logger.error("📊 Failed to compare the branch", undefined, {
        reason: error instanceof Error ? error.message : String(error),
      });
      process.exitCode = 1;
    }
  }
}
