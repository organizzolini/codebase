import { Module } from "@nestjs/common";

import { LongestHorizontalRunLengthAttributeService } from "./longest-horizontal-run-length-attribute.service";
import { LongestVerticalRunLengthAttributeService } from "./longest-vertical-run-length-attribute.service";
import { RunUtilitiesService } from "./run-utilities.service";

/**
 * Provides and exports every straight-run attribute evaluator — the
 * longest horizontal and vertical runs of ink over the whole grid — as one
 * group `AttributesModule` imports and re-exports.
 */
@Module({
  controllers: [],
  exports: [
    RunUtilitiesService,
    LongestHorizontalRunLengthAttributeService,
    LongestVerticalRunLengthAttributeService,
  ],
  imports: [],
  providers: [
    LongestHorizontalRunLengthAttributeService,
    LongestVerticalRunLengthAttributeService,
    RunUtilitiesService,
  ],
})
export class RunUtilitiesModule {}
