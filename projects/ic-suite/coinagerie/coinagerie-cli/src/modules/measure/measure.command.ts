import { MEASURE_FORMATS, RunService } from "@coinagerie/core";
import { Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { LoggerService } from "@codebase/observability";

import { findDirectoriesRefusal } from "./measure.constants";

import type { MeasureCommandOptions } from "./measure.types";
import type { DirectoryVerdict, MeasureResult } from "@coinagerie/core";

/**
 * The `measure` command: collects the vocabulary, then checks, writes, or prints it.
 *
 * Alone it takes `--config`, never searched for, and checks by default. Over
 * named directories it prints a JSON array of verdicts instead.
 */
@Command({
  arguments: "[directories...]",
  description:
    "Check, write, or print the glossary words of the working directory, or of each directory named",
  name: "measure",
})
@Injectable()
export class MeasureCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly runService: RunService,
    private readonly logger: LoggerService,
  ) {
    super();
    this.logger.setContext(MeasureCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Refuses a run over directories that cannot go ahead, saying why. */
  private refuseDirectories(
    directories: readonly string[],
    options: MeasureCommandOptions,
  ): boolean {
    const reason = findDirectoriesRefusal(directories, options);

    if (reason === undefined) {
      return false;
    }

    this.logger.error("🪙 Rejected the command line", undefined, { reason });
    process.exitCode = 1;

    return true;
  }

  /** Logs what one run found, prints its words, and sets the exit code. */
  private reportResult({ entries, failed, printed }: MeasureResult): void {
    for (const { context, level, message } of entries) {
      if (level === "error") {
        this.logger.error(message, undefined, context);
      } else {
        this.logger.info(message, undefined, context);
      }
    }

    if (printed !== undefined) {
      process.stdout.write(printed);
      this.logger.debug("🪙 Printed the words of a project");
    }

    if (failed) {
      process.exitCode = 1;
    }
  }

  /** Prints every directory's verdict, failing when any did. */
  private reportVerdicts(verdicts: readonly DirectoryVerdict[]): void {
    process.stdout.write(`${JSON.stringify(verdicts)}\n`);
    process.exitCode = verdicts.every(({ ok }) => ok) ? 0 : 1;
  }

  // 🌎 Public Methods

  /** Reads `--check`, the default: fail on any disagreement. */
  @Option({
    description:
      "Fail when a glossary's words disagree with the code's (the default)",
    flags: "--check",
  })
  public parseCheck(): boolean {
    return true;
  }

  /** Reads `--config`, the required configuration file, relative to the working directory. */
  @Option({
    description:
      "Required. Path to a coinagerie configuration file, relative to the working directory; never searched for",
    flags: "--config <config>",
  })
  public parseConfig(value: string): string {
    return value;
  }

  /** Reads `--description`, the text rendered under every markdown heading. */
  @Option({
    description:
      "Text rendered under the heading of every markdown destination, replacing the configured description",
    flags: "--description <description>",
  })
  public parseDescription(value: string): string {
    return value;
  }

  /** Reads `--exclude-paths`, repeatable, each adding a glob to leave out. */
  @Option({
    description:
      "Glob of files to leave out of the scan, replacing the configured exclude.paths; repeat for several",
    flags: "--exclude-paths <glob>",
  })
  public parseExcludePaths(value: string, previous: string[] = []): string[] {
    return [...previous, value];
  }

  /** Reads `--format`, which prints the words instead of checking them. */
  @Option({
    description: `Print the words to standard output as ${MEASURE_FORMATS.join(" or ")}, instead of checking; not with --check or --write`,
    flags: "-f, --format <format>",
  })
  public parseFormat(value: string): string {
    return value;
  }

  /** Reads `--include`, repeatable, each adding a glob to scan. */
  @Option({
    description:
      "Glob of files to scan, replacing the configured include; repeat for several",
    flags: "--include <glob>",
  })
  public parseInclude(value: string, previous: string[] = []): string[] {
    return [...previous, value];
  }

  /** Reads `--output-json`, a JSON glossary path relative to the working directory. */
  @Option({
    description:
      "JSON glossary to check or write, replacing the configured outputs",
    flags: "--output-json <path>",
  })
  public parseOutputJson(value: string): string {
    return value;
  }

  /** Reads `--output-markdown`, a markdown file relative to the working directory. */
  @Option({
    description:
      "Markdown file holding a glossary block to check or write, replacing the configured outputs",
    flags: "--output-markdown <path>",
  })
  public parseOutputMarkdown(value: string): string {
    return value;
  }

  /** Reads `--project-configuration-path`, each named directory's configuration. */
  @Option({
    description:
      "Required with directories. Path to each one's coinagerie configuration, relative to that directory; never searched for",
    flags: "--project-configuration-path <path>",
  })
  public parseProjectConfigurationPath(value: string): string {
    return value;
  }

  /** Reads `--write`, which rewrites every glossary. */
  @Option({
    description:
      "Rewrite every glossary to hold exactly the code's words, keeping definitions",
    flags: "--write",
  })
  public parseWrite(): boolean {
    return true;
  }

  /** Runs what the command line asked for, then says what it found. */
  async run(
    directories: string[],
    options: MeasureCommandOptions = {},
  ): Promise<void> {
    const { projectConfigurationPath, ...single } = options;

    if (directories.length === 0 && projectConfigurationPath === undefined) {
      this.reportResult(
        await this.runService.measureDirectory(single, process.cwd()),
      );
    } else if (!this.refuseDirectories(directories, options)) {
      this.reportVerdicts(
        await this.runService.measureDirectories({
          directories,
          mode: options.write === true ? "write" : "check",
          projectConfigurationPath: String(projectConfigurationPath),
          workspaceRoot: process.cwd(),
        }),
      );
    }
  }
}
