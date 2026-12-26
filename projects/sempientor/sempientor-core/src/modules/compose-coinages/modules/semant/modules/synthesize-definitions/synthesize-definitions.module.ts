import { Module } from "@nestjs/common";

import { ModelModule } from "../../../../../model/model.module";

import { ReadRepliesModule } from "./modules/read-replies/read-replies.module";
import { SynthesizeDefinitionsService } from "./synthesize-definitions.service";

/**
 * Registers the definition synthesizer over the model contract, which binds to
 * OpenRouter and reads its variables on first use, so importing it never fails at boot.
 */
@Module({
  controllers: [],
  exports: [SynthesizeDefinitionsService],
  imports: [ModelModule, ReadRepliesModule],
  providers: [SynthesizeDefinitionsService],
})
export class SynthesizeDefinitionsModule {}
