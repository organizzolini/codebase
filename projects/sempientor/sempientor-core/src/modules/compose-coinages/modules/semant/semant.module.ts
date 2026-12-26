import { Module } from "@nestjs/common";

import { GraphRunsModule } from "@codebase/inference";

import { ModelFailuresModule } from "../../../model/modules/model-failures/model-failures.module";

import { MorphemizeWordModule } from "./modules/morphemize-word/morphemize-word.module";
import { SelectReadingsModule } from "./modules/select-readings/select-readings.module";
import { SynthesizeDefinitionsModule } from "./modules/synthesize-definitions/synthesize-definitions.module";
import { SemantService } from "./semant.service";

/**
 * Registers the semant service over the morphemizer, which reads only the
 * database, the synthesizer, whose model binds to OpenRouter on first use, and
 * the graph runs that record each query. Importing it never fails at boot.
 */
@Module({
  controllers: [],
  exports: [SemantService],
  imports: [
    GraphRunsModule,
    MorphemizeWordModule,
    SelectReadingsModule,
    SynthesizeDefinitionsModule,
    ModelFailuresModule,
  ],
  providers: [SemantService],
})
export class SemantModule {}
