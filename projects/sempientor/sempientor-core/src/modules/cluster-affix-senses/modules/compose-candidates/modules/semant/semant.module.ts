import { Module } from "@nestjs/common";

import { GraphRunsModule } from "../../../../../graph-runs/graph-runs.module";
import { MorphemizeWordModule } from "../morphemize-word/morphemize-word.module";
import { SynthesizeDefinitionsModule } from "../synthesize-definitions/synthesize-definitions.module";

import { SemantService } from "./semant.service";

/**
 * Registers the semant service over the morphemizer, which reads only the
 * database, the synthesizer, whose model binds to OpenRouter on first use, and
 * the graph runs that save each query's thread, so importing it never fails at boot.
 */
@Module({
  controllers: [],
  exports: [SemantService],
  imports: [GraphRunsModule, MorphemizeWordModule, SynthesizeDefinitionsModule],
  providers: [SemantService],
})
export class SemantModule {}
