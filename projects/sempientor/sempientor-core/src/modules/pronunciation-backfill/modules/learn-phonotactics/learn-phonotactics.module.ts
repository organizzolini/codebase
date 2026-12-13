import { Module } from "@nestjs/common";

import { LearnPhonotacticsService } from "./learn-phonotactics.service";

/**
 * Registers the learning service, which reads the stored pronunciations and
 * writes the phonotactic statistics, so it needs only the database.
 */
@Module({
  controllers: [],
  exports: [LearnPhonotacticsService],
  imports: [],
  providers: [LearnPhonotacticsService],
})
export class LearnPhonotacticsModule {}
