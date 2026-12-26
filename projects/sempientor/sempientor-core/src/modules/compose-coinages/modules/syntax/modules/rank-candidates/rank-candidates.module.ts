import { Module } from "@nestjs/common";

import { ModelModule } from "../../../../../model/model.module";
import { ModelRepliesModule } from "../../../../../model/modules/model-replies/model-replies.module";

import { RankCandidatesService } from "./rank-candidates.service";

/**
 * Registers the candidate ranker over the model contract, which binds to
 * OpenRouter and reads its variables on first use, so importing it never fails at boot.
 */
@Module({
  controllers: [],
  exports: [RankCandidatesService],
  imports: [ModelModule, ModelRepliesModule],
  providers: [RankCandidatesService],
})
export class RankCandidatesModule {}
