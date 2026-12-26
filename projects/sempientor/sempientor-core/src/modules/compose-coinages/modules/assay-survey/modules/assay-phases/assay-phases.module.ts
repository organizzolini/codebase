import { Module } from "@nestjs/common";

import { VectorsModule } from "../../../../../embed-senses/modules/vectors/vectors.module";
import { ModelModule } from "../../../../../model/model.module";
import { SimilarSensesModule } from "../../../../../similar-senses/similar-senses.module";

import { AssayPhasesService } from "./assay-phases.service";
import { ScoreCoinagesModule } from "./modules/score-coinages/score-coinages.module";

/**
 * Registers the meaning service over the model contract, which binds to
 * OpenRouter and reads its variables on first use, so importing it never fails at boot.
 */
@Module({
  controllers: [],
  exports: [AssayPhasesService],
  imports: [
    ModelModule,
    ScoreCoinagesModule,
    SimilarSensesModule,
    VectorsModule,
  ],
  providers: [AssayPhasesService],
})
export class AssayPhasesModule {}
