import { Module } from "@nestjs/common";

import { ProgressiveUtilitiesModule } from "../../../../../progressive-utilities/progressive-utilities.module";
import { ProgressiveAspectModule } from "../../../aspects-utilities/modules/progressive-aspect/progressive-aspect.module";

import { MinorAspectsProgressiveService } from "./minor-aspects-progressive.service";

/**
 * NestJS module providing MinorAspectsProgressiveService. Exports {@link MinorAspectsProgressiveService}.
 */
@Module({
  controllers: [],
  exports: [MinorAspectsProgressiveService],
  imports: [ProgressiveAspectModule, ProgressiveUtilitiesModule],
  providers: [MinorAspectsProgressiveService],
})
export class MinorAspectsProgressiveModule {}
