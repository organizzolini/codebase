import { Module } from "@nestjs/common";

import { ModelModule } from "../../../model/model.module";
import { SimilarSensesModule } from "../../similar-senses.module";

import { ProbePointsService } from "./probe-points.service";

/**
 * Registers the probe points service over the similar senses search and the
 * model contract, which reads its variables on first use, so booting never fails.
 */
@Module({
  controllers: [],
  exports: [ProbePointsService],
  imports: [ModelModule, SimilarSensesModule],
  providers: [ProbePointsService],
})
export class ProbePointsModule {}
