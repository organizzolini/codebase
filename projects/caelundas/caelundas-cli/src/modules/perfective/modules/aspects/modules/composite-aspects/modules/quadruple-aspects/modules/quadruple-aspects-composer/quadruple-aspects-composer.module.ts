import { Module } from "@nestjs/common";

import { ProgressiveUtilitiesModule } from "../../../../../../../../../progressive-utilities/progressive-utilities.module";
import { AspectsUtilitiesModule } from "../../../../../aspects-utilities/aspects-utilities.module";
import { QuadrupleAspectsBaseModule } from "../quadruple-aspects-base/quadruple-aspects-base.module";

import { QuadrupleAspectsComposerService } from "./quadruple-aspects-composer.service";

/**
 * NestJS module providing QuadrupleAspectsComposerService. Exports {@link QuadrupleAspectsComposerService}.
 */
@Module({
  controllers: [],
  exports: [QuadrupleAspectsComposerService],
  imports: [
    AspectsUtilitiesModule,
    ProgressiveUtilitiesModule,
    QuadrupleAspectsBaseModule,
  ],
  providers: [QuadrupleAspectsComposerService],
})
export class QuadrupleAspectsComposerModule {}
