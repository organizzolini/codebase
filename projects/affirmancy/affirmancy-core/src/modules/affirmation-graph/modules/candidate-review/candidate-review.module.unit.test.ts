import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { CandidateReviewModule } from "./candidate-review.module";
import { CandidateReviewService } from "./candidate-review.service";

describe(CandidateReviewModule, () => {
  it("provides and exports the service", () => {
    expectModuleProvides(CandidateReviewModule, CandidateReviewService);
    expectModuleExports(CandidateReviewModule, CandidateReviewService);
  });
});
