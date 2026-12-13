import { Module } from "@nestjs/common";

import { GraphRunsModule } from "../../../../../../../graph-runs/graph-runs.module";
import { ModelModule } from "../../../../../../../model/model.module";
import { BlockMeaningModule } from "../block-meaning/block-meaning.module";

import { AssaySurveyService } from "./assay-survey.service";

/**
 * Registers the survey assay over the meaning phases and the graph runs that
 * checkpoint it; only the meaning phases reach the model, which binds on first use.
 */
@Module({
  controllers: [],
  exports: [AssaySurveyService],
  imports: [BlockMeaningModule, GraphRunsModule, ModelModule],
  providers: [AssaySurveyService],
})
export class AssaySurveyModule {}
