import { Module } from "@nestjs/common";

import { SimilarSensesModule } from "../../../../../compose-candidates/modules/similar-senses/similar-senses.module";
import { ModelModule } from "../../../../../model/model.module";

import { ProbePointsService } from "./probe-points.service";

/**
 * Registers the probe points service over the similar senses search and the
 * model contract. A probe calls no model but reads `OPENROUTER_EMBEDDING_MODEL`
 * on first use, to pick senses that model embedded, so booting never fails.
 */
@Module({
  controllers: [],
  exports: [ProbePointsService],
  imports: [ModelModule, SimilarSensesModule],
  providers: [ProbePointsService],
})
export class ProbePointsModule {}
