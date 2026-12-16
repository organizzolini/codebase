import { Module } from "@nestjs/common";

import { ProgressiveUtilitiesModule } from "../../../../../progressive-utilities/progressive-utilities.module";
import { ProgressiveAspectModule } from "../../../aspects-utilities/modules/progressive-aspect/progressive-aspect.module";

import { SpecialtyAspectsProgressiveService } from "./specialty-aspects-progressive.service";

/**
 * NestJS module providing SpecialtyAspectsProgressiveService. Exports {@link SpecialtyAspectsProgressiveService}.
 */
@Module({
  controllers: [],
  exports: [SpecialtyAspectsProgressiveService],
  imports: [ProgressiveAspectModule, ProgressiveUtilitiesModule],
  providers: [SpecialtyAspectsProgressiveService],
})
export class SpecialtyAspectsProgressiveModule {}
