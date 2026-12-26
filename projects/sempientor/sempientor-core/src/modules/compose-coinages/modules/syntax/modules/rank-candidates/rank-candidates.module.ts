import { Module } from "@nestjs/common";

import { ModelModule } from "../../../../../model/model.module";
import { ReadRepliesModule } from "../../../semant/modules/synthesize-definitions/modules/read-replies/read-replies.module";

import { RankCandidatesService } from "./rank-candidates.service";

/**
 * Registers the candidate ranker over the model contract, which binds to
 * OpenRouter and reads its variables on first use, so importing it never fails at boot.
 */
@Module({
  controllers: [],
  exports: [RankCandidatesService],
  imports: [ModelModule, ReadRepliesModule],
  providers: [RankCandidatesService],
})
export class RankCandidatesModule {}
