import { Inject, Injectable } from "@nestjs/common";
import { Command, CommandRunner } from "nest-commander";

import { LoggerService } from "@codebase/observability";
import { SempientorLearnPhonotacticsService } from "@codebase/sempientor-core";

/**
 * Learns English phonotactics from the stored pronunciations and logs the
 * run's summary. Rerunning over an unchanged corpus changes no rows.
 */
@Command({
  description:
    "Learn positional segment and biphone probabilities from the stored English pronunciations, replacing the stored statistics with ones from the whole corpus; run it after ingest and backfill-pronunciations, and before `survey phonotactic`. No hosted model is called",
  name: "learn-phonotactics",
})
@Injectable()
export class LearnPhonotacticsCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly logger: LoggerService,
    @Inject(SempientorLearnPhonotacticsService)
    private readonly learnService: SempientorLearnPhonotacticsService,
  ) {
    super();
    this.logger.setContext(LearnPhonotacticsCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Learns from the corpus and logs the rows supported and changed and the transcriptions learned and skipped. */
  async run(): Promise<void> {
    const summary = await this.learnService.learnPhonotactics();

    this.logger.log("🔤 Learned the phonotactic statistics", undefined, {
      ...summary,
    });
  }
}
