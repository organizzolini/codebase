import { Module } from "@nestjs/common";

import { ProgressiveUtilitiesModule } from "../../../../../../../progressive-utilities/progressive-utilities.module";
import { AspectsUtilitiesModule } from "../../../aspects-utilities/aspects-utilities.module";
import { CompoundShapesModule } from "../compound-shapes/compound-shapes.module";

import { TripleAspectsComposerModule } from "./modules/triple-aspects-composer/triple-aspects-composer.module";
import { TripleAspectsDetectorModule } from "./modules/triple-aspects-detector/triple-aspects-detector.module";
import { TripleAspectsService } from "./triple-aspects.service";

/**
 * NestJS module for 3-body compound aspect pattern detection.
 * Exports {@link TripleAspectsService} which identifies grand trines, hammers,
 * T-squares and yods from the active 2-body aspect registry.
 */
@Module({
  controllers: [],
  exports: [TripleAspectsService],
  imports: [
    TripleAspectsDetectorModule,
    TripleAspectsComposerModule,
    AspectsUtilitiesModule,
    CompoundShapesModule,
    ProgressiveUtilitiesModule,
  ],
  providers: [TripleAspectsService],
})
export class TripleAspectsModule {}
