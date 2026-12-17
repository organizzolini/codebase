import { Module } from "@nestjs/common";

import { MeasureRegistryService } from "./measure-registry.service";

/**
 * Measure registry module: aggregates each measure over a group's events and evaluates a metric's expression.
 */
@Module({
  controllers: [],
  exports: [MeasureRegistryService],
  imports: [],
  providers: [MeasureRegistryService],
})
export class MeasureRegistryModule {}
