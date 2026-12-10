import { readFile } from "node:fs/promises";

import { Inject, Injectable } from "@nestjs/common";
import { Command, CommandRunner } from "nest-commander";

import { LoggerService } from "@codebase/observability";
import { SempientorImportReviewService } from "@codebase/sempientor-core";

/**
 * Reads a marked-up review file back, recording each decision beside the
 * machine's verdicts and each approved definition as a coinage, then logs the
 * counts and warns about each row that could not be imported.
 */
@Command({
  arguments: "<file>",
  description:
    "Import the decisions and definitions marked up in a review file written by review-export. Approved candidates with a definition become coinages, rejected ones are recorded, pending ones are skipped, and importing the same file again changes nothing. A row that cannot be imported is reported with its row number and the rest still import",
  name: "review-import",
})
@Injectable()
export class ReviewImportCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly logger: LoggerService,
    @Inject(SempientorImportReviewService)
    private readonly importService: SempientorImportReviewService,
  ) {
    super();
    this.logger.setContext(ReviewImportCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Imports the review file and logs what it recorded. */
  async run(passedParameters: string[]): Promise<void> {
    const [file] = passedParameters;
    const text = await readFile(file ?? "", "utf8");
    const summary = await this.importService.importReview({ text });

    this.logger.log("📥 Imported review decisions", undefined, {
      approved: summary.approved,
      awaitingDefinition: summary.awaitingDefinition.length,
      changed: summary.changed,
      coinages: summary.coinages,
      errors: summary.errors.length,
      file,
      rejected: summary.rejected,
      skipped: summary.skipped,
    });

    for (const { candidateId, line, message, row } of summary.errors) {
      this.logger.warn(
        `⚠️ Skipped row ${row} (line ${line}): ${message}`,
        undefined,
        {
          candidateId,
        },
      );
    }
  }
}
