import { Module } from "@nestjs/common";

import { BlockMeaningModule } from "../../../../../block-meaning/block-meaning.module";

import { CompositionStepsService } from "./composition-steps.service";

/**
 * Registers the composition steps, which only compute over candidates, so it needs no configuration to boot.
 */
@Module({
  controllers: [],
  exports: [CompositionStepsService],
  imports: [BlockMeaningModule],
  providers: [CompositionStepsService],
})
export class CompositionStepsModule {}
