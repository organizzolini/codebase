import { Module } from "@nestjs/common";

import { SubmatrixUtilitiesModule } from "../../submatrix-utilities.module";

import { EmbeddedUCountAttributeService } from "./embedded-u-count-attribute.service";

/**
 * Provides and exports every embedded-motif attribute evaluator — unit
 * shapes read from a 2×2 window that ignore whatever other ink also passes
 * through it — as one group `AttributesModule` imports and re-exports.
 */
@Module({
  controllers: [],
  exports: [EmbeddedUCountAttributeService],
  imports: [SubmatrixUtilitiesModule],
  providers: [EmbeddedUCountAttributeService],
})
export class EmbeddedUCountAttributeModule {}
