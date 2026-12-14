import { Module } from "@nestjs/common";

import { InferenceModule } from "@codebase/inference";

import { PromptModule } from "../../../prompt/prompt.module";

import { DistinctnessService } from "./distinctness.service";

/** Owns the distinctness check: which stored lines say the same thing. */
@Module({
  controllers: [],
  exports: [DistinctnessService],
  imports: [InferenceModule, PromptModule],
  providers: [DistinctnessService],
})
export class DistinctnessModule {}
