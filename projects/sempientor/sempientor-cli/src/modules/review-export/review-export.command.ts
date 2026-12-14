import { writeFile } from "node:fs/promises";

import { Inject, Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { LoggerService } from "@codebase/observability";
import { SempientorExportCandidatesService } from "@codebase/sempientor-core";

import type { ReviewExportCommandOptions } from "./review-export.types";

/**
 * Writes a ranked batch of a survey's readings, with the evidence for each, to
 * a Markdown file for marking up away from a terminal, and logs how many were
 * written and how many survive in all.
 */
@Command({
  arguments: "<surveyId>",
  description:
    "Export the top readings of a survey, ranked by score, to a Markdown file with each reading's parts, flags, score and a decision and definition to fill in. Readings that break English spelling, and existing words with no new sense, are left out. Decided readings are left out unless --include-decided, and unjudged ones unless --include-pending. Running it again on the same database writes the same file",
  name: "review-export",
})
@Injectable()
export class ReviewExportCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly logger: LoggerService,
    @Inject(SempientorExportCandidatesService)
    private readonly exportService: SempientorExportCandidatesService,
  ) {
    super();
    this.logger.setContext(ReviewExportCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Parses `--include-decided`, a flag. */
  @Option({
    description:
      "List decided readings with their current decision and definition, to correct a definition or reverse a decision",
    flags: "-d, --include-decided",
  })
  parseIncludeDecided(): boolean {
    return true;
  }

  /** Parses `--include-pending`, a flag. */
  @Option({
    description: "Also export readings that have no meaning judgment yet",
    flags: "-p, --include-pending",
  })
  parseIncludePending(): boolean {
    return true;
  }

  /** Parses `--limit`, the most readings in the batch. */
  @Option({
    description: "Most readings in the batch, 50 by default, 1000 at most",
    flags: "-n, --limit <count>",
  })
  parseLimit(value: string): number {
    return Number.parseInt(value, 10);
  }

  /** Parses `--offset`, the readings skipped from the top. */
  @Option({
    description: "Readings to skip from the top of the ranking, 0 by default",
    flags: "--offset <count>",
  })
  parseOffset(value: string): number {
    return Number.parseInt(value, 10);
  }

  /** Parses `--output`, the file to write, passed through unchanged. */
  @Option({
    description: "The file to write the review to",
    flags: "-o, --output <file>",
    required: true,
  })
  parseOutput(value: string): string {
    return value;
  }

  /** Parses `--overwrite`, a flag. */
  @Option({
    description: "Replace the output file if it already exists",
    flags: "--overwrite",
  })
  parseOverwrite(): boolean {
    return true;
  }

  /** Exports the batch to the output file and logs what it holds. */
  async run(
    passedParameters: string[],
    options: ReviewExportCommandOptions,
  ): Promise<void> {
    const [surveyId] = passedParameters;
    const { output, overwrite, ...input } = options;
    const { exported, text, total } = await this.exportService.exportCandidates(
      { ...input, surveyId: surveyId ?? "" },
    );

    try {
      await writeFile(output, text, {
        encoding: "utf8",
        flag: overwrite === true ? "w" : "wx",
      });
    } catch (error) {
      if (
        error instanceof Error &&
        "code" in error &&
        error.code === "EEXIST"
      ) {
        throw new Error(
          `${output} already exists; pass --overwrite to replace it`,
          { cause: error },
        );
      }

      throw error;
    }

    this.logger.log("📝 Exported readings for review", undefined, {
      exported,
      output,
      surveyId,
      total,
    });
  }
}
