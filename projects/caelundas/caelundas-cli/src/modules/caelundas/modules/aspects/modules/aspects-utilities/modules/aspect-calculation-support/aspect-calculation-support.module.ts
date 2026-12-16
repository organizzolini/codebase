import { Module } from "@nestjs/common";

import { EphemerisModule } from "../../../../../../../ephemeris/ephemeris.module";

import { AspectCalculationSupportService } from "./aspect-calculation-support.service";

/**
 * Aspect calculation support module: shared support helpers for aspect detection and phase boundary calculations.
 */
@Module({
  controllers: [],
  exports: [AspectCalculationSupportService],
  imports: [EphemerisModule],
  providers: [AspectCalculationSupportService],
})
export class AspectCalculationSupportModule {}
