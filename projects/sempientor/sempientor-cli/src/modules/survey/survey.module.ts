import { Module } from "@nestjs/common";

import {
  SempientorComposeCoinagesModule,
  SempientorPlaceAxesModule,
  SempientorProbeExpressionsModule,
  SempientorScoreCoinagesModule,
  SempientorSurveyPhonotacticModule,
  SempientorSurveySemanticModule,
} from "@codebase/sempientor-core";

import { SurveyCommand } from "./survey.command";

/**
 * Registers the `survey` command over the candidate composition, phonotactic
 * and semantic survey services, none of which calls a hosted model.
 */
@Module({
  controllers: [],
  exports: [SurveyCommand],
  imports: [
    SempientorComposeCoinagesModule,
    SempientorScoreCoinagesModule,
    SempientorSurveyPhonotacticModule,
    SempientorSurveySemanticModule,
    SempientorPlaceAxesModule,
    SempientorProbeExpressionsModule,
  ],
  providers: [SurveyCommand],
})
export class SurveyModule {}
