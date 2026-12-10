import { Module } from "@nestjs/common";

import {
  SempientorComposeCandidatesModule,
  SempientorSurveyPhonotacticModule,
} from "@codebase/sempientor-core";

import { SurveyCommand } from "./survey.command";

/**
 * Registers the `survey` command over the candidate composition and
 * phonotactic survey services, neither of which needs a hosted model.
 */
@Module({
  controllers: [],
  exports: [SurveyCommand],
  imports: [
    SempientorComposeCandidatesModule,
    SempientorSurveyPhonotacticModule,
  ],
  providers: [SurveyCommand],
})
export class SurveyModule {}
