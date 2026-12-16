import { Module } from "@nestjs/common";

import { ProgressiveUtilitiesModule } from "../../../../../progressive-utilities/progressive-utilities.module";
import { ProgressiveAspectModule } from "../../../aspects-utilities/modules/progressive-aspect/progressive-aspect.module";

import { MajorAspectProgressiveService } from "./major-aspect-progressive.service";

/**
 * NestJS module providing MajorAspectProgressiveService. Exports {@link MajorAspectProgressiveService}.
 */
@Module({
  controllers: [],
  exports: [MajorAspectProgressiveService],
  imports: [ProgressiveAspectModule, ProgressiveUtilitiesModule],
  providers: [MajorAspectProgressiveService],
})
export class MajorAspectProgressiveModule {}
