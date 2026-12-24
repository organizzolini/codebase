import path from "node:path";

import { ChangesService, RunService } from "@codometer/core";
import { ConfigurationService } from "@codometer/input";
import { Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { LoggerService } from "@codebase/observability";

import type {
  ChangesRunOptions,
  ReportChangesArguments,
} from "@codometer/core";

/**
 * CLI entry point for the pull request change report.
 *
 * With `--base`, lists what a branch changed; without it, diffs each project's
 * report against a baseline. Posting the section is the caller's job, keeping
 * this command forge-independent.
 */
@Command({
  description: "Report what changed, against a base ref or a baseline",
  name: "changes",
})
@Injectable()
export class ChangesCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly configurationService: ConfigurationService,
    private readonly changesService: ChangesService,
    private readonly runService: RunService,
    private readonly logger: LoggerService,
  ) {
    super();
    this.logger.setContext(ChangesCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** What to compare, refusing flags that cannot say it. */
  private readComparison(options: ChangesRunOptions): ReportChangesArguments {
    const { base, head } = options;
    const configurationPath = this.configurationService.parseOptionalOption(
      options.config,
    );

    if (typeof base !== "string" || base === "") {
      throw new Error("--base needs a ref.");
    }

    if (head !== undefined && (typeof head !== "string" || head === "")) {
      throw new Error("--head needs a ref.");
    }

    if (configurationPath === undefined) {
      throw new Error(
        "--base needs --config, naming the configuration that declares `changes`.",
      );
    }

    this.refuseCharacterLimit(options.maximumCharacters);

    return {
      base,
      baselineDirectory: this.configurationService.parseOptionalOption(
        options.baseline,
      ),
      // Read from where the command runs, not from `--directory`.
      configurationPath: path.resolve(configurationPath),
      head,
      workingDirectory: path.resolve(
        this.configurationService.parseDirectoryOption(options.directory),
      ),
    };
  }

  /** Refuses a `--maximum-characters` that is not a positive whole number. */
  private refuseCharacterLimit(value: unknown): void {
    if (value === undefined) {
      return;
    }

    const text = typeof value === "string" ? value : "";

    if (!/^[1-9]\d*$/.test(text) || !Number.isSafeInteger(Number(text))) {
      throw new Error(
        `--maximum-characters takes a positive whole number, not "${text}".`,
      );
    }
  }

  // 🌎 Public Methods

  /** Parse the ref the branch left; kept when empty, to be refused. */
  @Option({
    description: "Compare with the point where the branch left this ref",
    flags: "--base <ref>",
  })
  public parseBase(value: string): string {
    return value;
  }

  /** Parse the baseline directory holding a snapshot of the reports. */
  @Option({
    description: "Directory holding a baseline snapshot of the reports",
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
    description: "Configuration that declares `changes`, required with --base",
    flags: "--config <path>",
  })
  public parseConfig(value: string): string {
    return value;
  }

  /** Parse the directory to look for codometer reports in. */
  @Option({
    description:
      "Directory to look for codometer reports in; with --base, where the comparison runs",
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
    description:
      "Most characters the section may hold, markers included, with --base",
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

  /** Lists what changed since `--base`, or diffs reports against the baseline. `report` is called here to limit call depth. */
  async run(
    _passedParameters: string[],
    options: ChangesRunOptions,
  ): Promise<void> {
    if (options.base === undefined) {
      const collection = this.runService.collectChanges(options, process.cwd());

      this.logger.info("⏲️ Collected the codometer change report", undefined, {
        failures: collection.failures.length,
        rows: collection.rows.length,
      });

      await this.runService.emitChanges(options, collection);
      return;
    }

    try {
      const { report, types } = await this.changesService.report(
        this.readComparison(options),
      );

      this.logger.info("⏲️ Compared the branch with its base", undefined, {
        failures: report.failures.length,
        items: report.items.length,
      });

      await this.runService.emitChangeReport(options, report, types);
    } catch (error: unknown) {
      this.logger.error("📊 Failed to compare the branch", undefined, {
        reason: error instanceof Error ? error.message : String(error),
      });
      process.exitCode = 1;
    }
  }
}
