import { Module } from "@nestjs/common";

import { GraphRunsModule } from "@codebase/inference";

import { SynthesizeDefinitionsModule } from "../synthesize-definitions/synthesize-definitions.module";

import { MorphemizeWordModule } from "./modules/morphemize-word/morphemize-word.module";
import { SemantService } from "./semant.service";

/**
 * Registers the semant service over the morphemizer, which reads only the
 * database, the synthesizer, whose model binds to OpenRouter on first use, and
 * the graph runs that record each query. Importing it never fails at boot.
 */
@Module({
  controllers: [],
  exports: [SemantService],
  imports: [GraphRunsModule, MorphemizeWordModule, SynthesizeDefinitionsModule],
  providers: [SemantService],
})
export class SemantModule {}
