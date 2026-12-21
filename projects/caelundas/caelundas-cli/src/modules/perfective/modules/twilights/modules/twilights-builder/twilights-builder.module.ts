import { Module } from "@nestjs/common";

import { TwilightsBuilderService } from "./twilights-builder.service";

/**
 * NestJS module providing TwilightsBuilderService. Exports {@link TwilightsBuilderService}.
 */
@Module({
  controllers: [],
  exports: [TwilightsBuilderService],
  imports: [],
  providers: [TwilightsBuilderService],
})
export class TwilightsBuilderModule {}
