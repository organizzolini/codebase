import { Module } from "@nestjs/common";

import { PromptService } from "./prompt.service";

/** Owns the prompts and the Zod shapes the model's answers are checked against. */
@Module({
  controllers: [],
  exports: [PromptService],
  imports: [],
  providers: [PromptService],
})
export class PromptModule {}
