import { Module } from "@nestjs/common";

import { InferenceModule } from "@codebase/inference";

import { PromptModule } from "../../../prompt/prompt.module";

import { FacetAssignmentService } from "./facet-assignment.service";

/** Owns the facet matching: which facets each grammar writes from. */
@Module({
  controllers: [],
  exports: [FacetAssignmentService],
  imports: [InferenceModule, PromptModule],
  providers: [FacetAssignmentService],
})
export class FacetAssignmentModule {}
