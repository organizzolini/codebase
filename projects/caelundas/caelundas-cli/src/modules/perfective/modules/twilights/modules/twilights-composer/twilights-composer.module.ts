import { Module } from "@nestjs/common";

import { ProgressiveUtilitiesModule } from "../../../../../progressive-utilities/progressive-utilities.module";
import { TwilightsBuilderModule } from "../twilights-builder/twilights-builder.module";

import { TwilightsComposerService } from "./twilights-composer.service";

/**
 * NestJS module providing TwilightsComposerService. Exports {@link TwilightsComposerService}.
 */
@Module({
  controllers: [],
  exports: [TwilightsComposerService],
  imports: [ProgressiveUtilitiesModule, TwilightsBuilderModule],
  providers: [TwilightsComposerService],
})
export class TwilightsComposerModule {}
