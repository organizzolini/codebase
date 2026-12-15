import { Module } from "@nestjs/common";

import { ModelModule } from "../../../../../model/model.module";
import { BlockMeaningModule } from "../../../block-meaning/block-meaning.module";
import { SynthesizeDefinitionsModule } from "../../../synthesize-definitions/synthesize-definitions.module";

import { RankCandidatesService } from "./rank-candidates.service";

/**
 * Registers the candidate ranker over the model contract, which binds to
 * OpenRouter and reads its variables on first use, so importing it never fails at boot.
 */
@Module({
  controllers: [],
  exports: [RankCandidatesService],
  imports: [ModelModule, SynthesizeDefinitionsModule, BlockMeaningModule],
  providers: [RankCandidatesService],
})
export class RankCandidatesModule {}
