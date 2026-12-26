import { Module } from "@nestjs/common";

import { LearnPhonotacticsService } from "./learn-phonotactics.service";
import { TranscriptionsModule } from "./modules/transcriptions/transcriptions.module";

/**
 * Registers the learning service, which reads the stored pronunciations and
 * writes the phonotactic statistics, so it needs only the database.
 */
@Module({
  controllers: [],
  exports: [LearnPhonotacticsService],
  imports: [TranscriptionsModule],
  providers: [LearnPhonotacticsService],
})
export class LearnPhonotacticsModule {}
