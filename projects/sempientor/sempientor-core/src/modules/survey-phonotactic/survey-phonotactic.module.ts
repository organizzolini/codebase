import { Module } from "@nestjs/common";

import { TranscriptionsModule } from "./modules/learn-phonotactics/modules/transcriptions/transcriptions.module";
import { ScoreWordlikenessModule } from "./modules/score-wordlikeness/score-wordlikeness.module";
import { SurveyPhonotacticService } from "./survey-phonotactic.service";

/**
 * Registers the phonotactic survey, which scores sequences with the
 * wordlikeness model and writes gaps to the database; it calls no model.
 */
@Module({
  controllers: [],
  exports: [SurveyPhonotacticService],
  imports: [ScoreWordlikenessModule, TranscriptionsModule],
  providers: [SurveyPhonotacticService],
})
export class SurveyPhonotacticModule {}
