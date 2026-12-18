import { Module } from "@nestjs/common";

import { ScoreWordlikenessModule } from "./modules/score-wordlikeness/score-wordlikeness.module";
import { SurveyPhonotacticService } from "./survey-phonotactic.service";

/**
 * Registers the phonotactic survey, which scores sequences with the
 * wordlikeness model and writes gaps to the database; it calls no model.
 */
@Module({
  controllers: [],
  exports: [SurveyPhonotacticService],
  imports: [ScoreWordlikenessModule],
  providers: [SurveyPhonotacticService],
})
export class SurveyPhonotacticModule {}
