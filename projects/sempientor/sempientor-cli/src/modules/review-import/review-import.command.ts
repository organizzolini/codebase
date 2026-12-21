import { readFile } from "node:fs/promises";

import { Inject, Injectable } from "@nestjs/common";
import { Command, CommandRunner } from "nest-commander";

import { LoggerService } from "@codebase/observability";
import { SempientorImportReviewService } from "@codebase/sempientor-core";

/**
 * Reads a marked-up review file back, recording each decision and definition
 * on its reading, then logs the summary: counts, approvals awaiting a
 * definition and each row's error.
 */
@Command({
  arguments: "<file>",
  description:
    "Import the decisions and definitions marked up in a review file written by review-export. Each decision and definition is recorded on its reading: approved readings with a definition are ready for the dictionary, rejected ones are recorded, pending ones are skipped, and importing the same file again changes nothing. A row that cannot be imported is reported with its row number and the rest still import",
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

    this.logger.log(
      `📥 Imported review decisions\n${summary.text}`,
      undefined,
      {
        file,
      },
    );
  }
}
