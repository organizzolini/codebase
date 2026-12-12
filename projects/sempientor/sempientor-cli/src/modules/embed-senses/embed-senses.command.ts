import { Inject, Injectable } from "@nestjs/common";
import { Command, CommandRunner } from "nest-commander";

import { LoggerService } from "@codebase/observability";
import { SempientorEmbedSensesService } from "@codebase/sempientor-core";

/**
 * Embeds the senses that lack a current embedding and logs the run's summary.
 * A spent daily quota ends the run with exit code zero; the next run resumes.
 */
@Command({
  description:
    "Embed each word sense into its vector column with the configured model, skipping senses already embedded by it, in batches of at most 500; when the daily quota is spent it stops cleanly and the next run resumes",
  name: "embed-senses",
})
@Injectable()
export class EmbedSensesCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly logger: LoggerService,
    @Inject(SempientorEmbedSensesService)
    private readonly embedSensesService: SempientorEmbedSensesService,
  ) {
    super();
    this.logger.setContext(EmbedSensesCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Embeds the pending senses and logs how many, how many were skipped and whether the quota ended the run. */
  async run(): Promise<void> {
    const summary = await this.embedSensesService.embedSenses();

    if (summary.quotaExhausted) {
      this.logger.warn(
        "⏳ Stopped because the daily quota is spent; run again to resume",
        undefined,
        { ...summary },
      );

      return;
    }

    this.logger.log("✨ Embedded the word senses", undefined, { ...summary });
  }
}
