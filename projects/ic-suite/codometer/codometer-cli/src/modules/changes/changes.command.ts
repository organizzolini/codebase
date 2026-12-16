import { RunService } from "@codometer/core";
import { ConfigurationService } from "@codometer/input";
import { Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { LoggerService } from "@codebase/observability";

import type { ChangesRunOptions } from "@codometer/core";

/**
 * CLI entry point for the pull request change report.
 *
 * Diffs each project's codometer report against a baseline snapshot, and writes
 * a local markdown file. Handing that file to a PR or wiki is the caller's job,
 * keeping this command forge-independent.
 */
@Command({
  description: "Report codometer's changes against a baseline",
  name: "changes",
})
@Injectable()
export class ChangesCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly configurationService: ConfigurationService,
    private readonly runService: RunService,
    private readonly logger: LoggerService,
  ) {
    super();
    this.logger.setContext(ChangesCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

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

  /** Parse the directory to look for codometer reports in. */
  @Option({
    description: "Directory to look for codometer reports in",
    flags: "-d, --directory [directory]",
  })
  public parseDirectory(value: unknown): string {
    return this.configurationService.parseDirectoryOption(value);
  }

  /** Parse the markdown document the report is spliced into. */
  @Option({
    description: "Markdown document to splice the report into",
    flags: "--markdown [markdown]",
  })
  public parseMarkdown(value: unknown): string | undefined {
    return this.configurationService.parseOptionalOption(value);
  }

  /** Parse the file the report is written to on its own. */
  @Option({
    description: "File to write the report to",
    flags: "--output [output]",
  })
  public parseOutput(value: unknown): string | undefined {
    return this.configurationService.parseOptionalOption(value);
  }

  /** Diffs every project's report against the baseline, and emits the result. */
  async run(
    _passedParameters: string[],
    options: ChangesRunOptions,
  ): Promise<void> {
    const collection = this.runService.collectChanges(options, process.cwd());

    this.logger.info("⏲️ Collected the codometer change report", undefined, {
      failures: collection.failures.length,
      rows: collection.rows.length,
    });

    await this.runService.emitChanges(options, collection);
  }
}
