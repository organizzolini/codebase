import { Module } from "@nestjs/common";

import { SynthesizeDefinitionsModule } from "../synthesize-definitions/synthesize-definitions.module";

import { MorphemizeWordModule } from "./modules/morphemize-word/morphemize-word.module";
import { SemantService } from "./semant.service";

/**
 * Registers the semant service over the morphemizer, which reads only the
 * database, and the synthesizer, whose model binds to OpenRouter on first use,
 * so importing it never fails at boot.
 */
@Module({
  controllers: [],
  exports: [SemantService],
  imports: [MorphemizeWordModule, SynthesizeDefinitionsModule],
  providers: [SemantService],
})
export class SemantModule {}
