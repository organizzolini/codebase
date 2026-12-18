import { Module } from "@nestjs/common";

import { SimilarSensesModule } from "../../../similar-senses/similar-senses.module";

import { PlaceAxesModule } from "./modules/place-axes/place-axes.module";
import { ProbePointsModule } from "./modules/probe-points/probe-points.module";
import { ReduceDomainService } from "./reduce-domain.service";

/**
 * Registers the reduce domain service over the probe points and similar senses
 * services. It calls no model itself and reads no variable at boot.
 */
@Module({
  controllers: [],
  exports: [ReduceDomainService],
  imports: [PlaceAxesModule, ProbePointsModule, SimilarSensesModule],
  providers: [ReduceDomainService],
})
export class ReduceDomainModule {}
