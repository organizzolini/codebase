import { Module } from "@nestjs/common";

import { TranscriptionsModule } from "../../../../../../../survey-phonotactic/modules/learn-phonotactics/modules/transcriptions/transcriptions.module";

import { ScreenCandidatesService } from "./screen-candidates.service";

/**
 * Screen candidates module: candidates composed, screened and ranked in memory.
 */
@Module({
  controllers: [],
  exports: [ScreenCandidatesService],
  imports: [TranscriptionsModule],
  providers: [ScreenCandidatesService],
})
export class ScreenCandidatesModule {}
