import { Module } from "@nestjs/common";

import { InferenceModule } from "@codebase/inference";

import { PromptModule } from "../../../prompt/prompt.module";

import { CandidateReviewService } from "./candidate-review.service";

/** Owns the grammar and subject validators that judge one written affirmation. */
@Module({
  controllers: [],
  exports: [CandidateReviewService],
  imports: [InferenceModule, PromptModule],
  providers: [CandidateReviewService],
})
export class CandidateReviewModule {}
