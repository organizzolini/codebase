import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { InferenceService } from "./inference.service";

/**
 * Owns the OpenRouter chat model: four temperature tiers, retries with
 * backoff, structured output, and token usage per call.
 */
@Module({
  controllers: [],
  exports: [InferenceService],
  imports: [LoggerModule],
  providers: [InferenceService],
})
export class InferenceModule {}
