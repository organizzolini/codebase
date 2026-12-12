import { Module } from "@nestjs/common";

import { ProgressiveUtilitiesModule } from "../../../../../progressive-utilities/progressive-utilities.module";

import { MajorAspectProgressiveService } from "./major-aspect-progressive.service";

/**
 * NestJS module providing MajorAspectProgressiveService. Exports {@link MajorAspectProgressiveService}.
 */
@Module({
  controllers: [],
  exports: [MajorAspectProgressiveService],
  imports: [ProgressiveUtilitiesModule],
  providers: [MajorAspectProgressiveService],
})
export class MajorAspectProgressiveModule {}
