import { Module } from "@nestjs/common";

import { MeasuresService } from "./measures.service";

/**
 * Measures module: what can be counted and its unit, the catalog tables and
 * the registry of how each aggregate is computed.
 */
@Module({
  controllers: [],
  exports: [MeasuresService],
  imports: [],
  providers: [MeasuresService],
})
export class MeasuresModule {}
