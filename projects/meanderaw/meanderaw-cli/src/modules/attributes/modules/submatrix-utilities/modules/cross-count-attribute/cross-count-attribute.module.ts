import { Module } from "@nestjs/common";

import { SubmatrixUtilitiesModule } from "../../submatrix-utilities.module";

import { CrossCountAttributeService } from "./cross-count-attribute.service";

/**
 * Provides and exports the 1×1 cross attribute evaluator as one group
 * `AttributesModule` imports and re-exports.
 */
@Module({
  controllers: [],
  exports: [CrossCountAttributeService],
  imports: [SubmatrixUtilitiesModule],
  providers: [CrossCountAttributeService],
})
export class CrossCountAttributeModule {}
