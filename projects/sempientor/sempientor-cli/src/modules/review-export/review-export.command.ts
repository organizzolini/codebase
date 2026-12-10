import { writeFile } from "node:fs/promises";

import { Inject, Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { LoggerService } from "@codebase/observability";
import { SempientorExportCandidatesService } from "@codebase/sempientor-core";

import type { ReviewExportCommandOptions } from "./review-export.types";

/**
 * Writes a ranked batch of a survey's surviving candidates, with the evidence
 * for each, to a Markdown file for marking up away from a terminal, and logs
 * how many were written and how many survive in all.
 */
@Command({
  arguments: "<surveyId>",
  description:
    "Export the top surviving candidates of a survey, ranked by the assay results, to a Markdown file with each candidate's composition, assay verdicts and a decision and definition to fill in. Decided candidates, rejected ones included, are left out unless --include-decided. A phonotactic survey needs --include-pending, is in form order rather than ranked by wordlikeness, and also lists attested words, ranked last. Running it again on the same database writes the same file",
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
      "List decided candidates with their current decision and definition, to correct a definition or reverse a decision",
    flags: "-d, --include-decided",
  })
  parseIncludeDecided(): boolean {
    return true;
  }

  /** Parses `--include-pending`, a flag. */
  @Option({
    description: "Also export candidates whose assays have not all run",
    flags: "-p, --include-pending",
  })
  parseIncludePending(): boolean {
    return true;
  }

  /** Parses `--limit`, the most candidates in the batch. */
  @Option({
    description: "Most candidates in the batch, 50 by default, 1000 at most",
    flags: "-n, --limit <count>",
  })
  parseLimit(value: string): number {
    return Number.parseInt(value, 10);
  }

  /** Parses `--offset`, the candidates skipped from the top. */
  @Option({
    description: "Candidates to skip from the top of the ranking, 0 by default",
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

    this.logger.log("📝 Exported candidates for review", undefined, {
      exported,
      output,
      surveyId,
      total,
    });
  }
}
