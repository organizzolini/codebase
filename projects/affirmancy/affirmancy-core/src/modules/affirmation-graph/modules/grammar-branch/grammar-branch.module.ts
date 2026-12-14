import { Module } from "@nestjs/common";

import { DatabaseModule } from "@codebase/affirmancy-db";
import { InferenceModule } from "@codebase/inference";

import { PromptModule } from "../../../prompt/prompt.module";
import { CandidateReviewModule } from "../candidate-review/candidate-review.module";
import { RetryDelayModule } from "../retry-delay/retry-delay.module";

import { GrammarBranchService } from "./grammar-branch.service";

/** Owns the branch that writes one grammar's affirmations. */
@Module({
  controllers: [],
  exports: [GrammarBranchService],
  imports: [
    CandidateReviewModule,
    DatabaseModule,
    InferenceModule,
    PromptModule,
    RetryDelayModule,
  ],
  providers: [GrammarBranchService],
})
export class GrammarBranchModule {}
