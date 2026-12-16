import { Module } from "@nestjs/common";

import { InferenceModule } from "@codebase/inference";

import { PromptModule } from "../../../prompt/prompt.module";
import { FacetAssignmentModule } from "../facet-assignment/facet-assignment.module";

import { DistinctnessService } from "./distinctness.service";

/** Owns the distinctness check: which stored affirmations say the same thing. */
@Module({
  controllers: [],
  exports: [DistinctnessService],
  imports: [FacetAssignmentModule, InferenceModule, PromptModule],
  providers: [DistinctnessService],
})
export class DistinctnessModule {}
