import { Module } from "@nestjs/common";

import { AspectsUtilitiesModule } from "../../../../../aspects-utilities/aspects-utilities.module";
import { TripleAspectsComposerModule } from "../triple-aspects-composer/triple-aspects-composer.module";

import { TripleAspectsDetectorService } from "./triple-aspects-detector.service";

/**
 * NestJS module providing TripleAspectsDetectorService. Exports {@link TripleAspectsDetectorService}.
 */
@Module({
  controllers: [],
  exports: [TripleAspectsDetectorService],
  imports: [AspectsUtilitiesModule, TripleAspectsComposerModule],
  providers: [TripleAspectsDetectorService],
})
export class TripleAspectsDetectorModule {}
