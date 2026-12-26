import { Module } from "@nestjs/common";

import { ProbeExpressionsModule } from "../probe-points/modules/probe-expressions/probe-expressions.module";

import { PlaceAxesService } from "./place-axes.service";

/**
 * Registers the axis placement service, which computes unit axis directions,
 * projects vectors onto placed axes, and summarizes axis coordinates.
 */
@Module({
  controllers: [],
  exports: [PlaceAxesService],
  imports: [ProbeExpressionsModule],
  providers: [PlaceAxesService],
})
export class PlaceAxesModule {}
