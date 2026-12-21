import { COLLECT_FORMATS, RunService } from "@coinagerie/core";
import { Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { LoggerService } from "@codebase/observability";

import type { CollectOptions } from "@coinagerie/core";

/**
 * The `coinagerie` command: collects the vocabulary, then prints, checks, or writes glossaries.
 *
 * `--config` is required and never searched for. `--check` exits 1 naming missing and
 * stale words; `--write` rewrites destinations, keeping definitions still in use.
 */
@Command({
  description:
    "List the words the code uses, and check or write a glossary of them",
  name: "collect",
  options: { isDefault: true },
})
@Injectable()
export class CollectCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly runService: RunService,
    private readonly logger: LoggerService,
  ) {
    super();
    this.logger.setContext(CollectCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Reads `--check`, which fails the run on any disagreement. */
  @Option({
    description: "Fail when a glossary's words disagree with the code's",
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

  /** Reads `--format`, the format printed when nothing is checked or written. */
  @Option({
    description: `Format printed to standard output when neither --check nor --write is given: ${COLLECT_FORMATS.join(" or ")}`,
    flags: "--format <format>",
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

  /** Reads `--write`, which rewrites every glossary. */
  @Option({
    description:
      "Rewrite every glossary to hold exactly the code's words, keeping definitions",
    flags: "--write",
  })
  public parseWrite(): boolean {
    return true;
  }

  /** Runs the collect for the working directory: logs its entries, prints its glossary, and sets the exit code. */
  async run(
    _passedParameters: string[],
    options: CollectOptions = {},
  ): Promise<void> {
    const { entries, failed, printed } = await this.runService.collect(
      options,
      process.cwd(),
    );

    for (const { context, level, message } of entries) {
      if (level === "error") {
        this.logger.error(message, undefined, context);
      } else {
        this.logger.info(message, undefined, context);
      }
    }

    if (printed !== undefined) {
      process.stdout.write(printed);
    }

    if (failed) {
      process.exitCode = 1;
    }
  }
}
