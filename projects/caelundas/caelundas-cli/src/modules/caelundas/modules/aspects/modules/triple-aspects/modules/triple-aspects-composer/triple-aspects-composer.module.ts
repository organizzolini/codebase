import { Module } from "@nestjs/common";

import { ProgressiveUtilitiesModule } from "../../../../../progressive-utilities/progressive-utilities.module";
import { AspectsUtilitiesModule } from "../../../aspects-utilities/aspects-utilities.module";

import { TripleAspectsComposerService } from "./triple-aspects-composer.service";

/**
 * NestJS module providing TripleAspectsComposerService. Exports {@link TripleAspectsComposerService}.
 */
@Module({
  controllers: [],
  exports: [TripleAspectsComposerService],
  imports: [AspectsUtilitiesModule, ProgressiveUtilitiesModule],
  providers: [TripleAspectsComposerService],
})
export class TripleAspectsComposerModule {}
