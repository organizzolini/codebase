import { Module } from "@nestjs/common";

import { DatabaseModule } from "@codebase/affirmancy-db";
import { InferenceModule } from "@codebase/inference";

import { PromptModule } from "../../../prompt/prompt.module";
import { AFFIRMATION_RETRY_DELAY } from "../../affirmation-graph.constants";
import { sleep } from "../../affirmation-graph.utilities";
import { CandidateReviewModule } from "../candidate-review/candidate-review.module";

import { GrammarBranchService } from "./grammar-branch.service";

/** Owns the branch that writes one grammar's affirmations; the wait between its attempts is `AFFIRMATION_RETRY_DELAY`, a real sleep unless a test replaces it. */
@Module({
  controllers: [],
  exports: [GrammarBranchService],
  imports: [
    CandidateReviewModule,
    DatabaseModule,
    InferenceModule,
    PromptModule,
  ],
  providers: [
    GrammarBranchService,
    { provide: AFFIRMATION_RETRY_DELAY, useValue: sleep },
  ],
})
export class GrammarBranchModule {}
