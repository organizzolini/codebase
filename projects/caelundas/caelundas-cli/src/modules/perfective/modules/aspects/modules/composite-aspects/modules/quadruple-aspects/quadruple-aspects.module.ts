import { Module } from "@nestjs/common";

import { ProgressiveUtilitiesModule } from "../../../../../../../progressive-utilities/progressive-utilities.module";
import { AspectsUtilitiesModule } from "../../../aspects-utilities/aspects-utilities.module";
import { CompoundShapesModule } from "../compound-shapes/compound-shapes.module";

import { QuadrupleAspectsBaseModule } from "./modules/quadruple-aspects-base/quadruple-aspects-base.module";
import { QuadrupleAspectsComposerModule } from "./modules/quadruple-aspects-composer/quadruple-aspects-composer.module";
import { QuadrupleAspectsService } from "./quadruple-aspects.service";

/**
 * NestJS module for 4-body compound aspect pattern detection.
 * Exports {@link QuadrupleAspectsService} which identifies grand crosses, kites
 * and the declared shapes from the active 2-body aspect registry.
 */
@Module({
  controllers: [],
  exports: [QuadrupleAspectsService],
  imports: [
    QuadrupleAspectsComposerModule,
    QuadrupleAspectsBaseModule,
    AspectsUtilitiesModule,
    CompoundShapesModule,
    ProgressiveUtilitiesModule,
  ],
  providers: [QuadrupleAspectsService],
})
export class QuadrupleAspectsModule {}
