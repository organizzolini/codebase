import { Module } from "@nestjs/common";

import { AspectCalculationSupportService } from "./aspect-calculation-support.service";

/**
 * Aspect calculation support module: shared support helpers for aspect detection and phase boundary calculations.
 */
@Module({
  controllers: [],
  exports: [AspectCalculationSupportService],
  imports: [],
  providers: [AspectCalculationSupportService],
})
export class AspectCalculationSupportModule {}
