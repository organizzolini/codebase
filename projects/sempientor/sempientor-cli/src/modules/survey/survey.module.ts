import { Module } from "@nestjs/common";

import { SempientorComposeCandidatesModule } from "@codebase/sempientor-core";

import { SurveyCommand } from "./survey.command";

/**
 * Registers the `survey` command over the candidate composition service,
 * which needs no hosted model.
 */
@Module({
  controllers: [],
  exports: [SurveyCommand],
  imports: [SempientorComposeCandidatesModule],
  providers: [SurveyCommand],
})
export class SurveyModule {}
