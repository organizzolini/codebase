import { Module } from "@nestjs/common";

import { SubmatrixUtilitiesModule } from "../../submatrix-utilities.module";

import { RectangleUtilitiesService } from "./rectangle-utilities.service";

/**
 * Provides and exports RectangleUtilitiesService, which evaluates the counts of
 * rings wider than tall and taller than wide.
 */
@Module({
  controllers: [],
  exports: [RectangleUtilitiesService],
  imports: [SubmatrixUtilitiesModule],
  providers: [RectangleUtilitiesService],
})
export class RectangleUtilitiesModule {}
