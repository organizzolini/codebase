import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { EmbeddingsModule } from "../embeddings/embeddings.module";
import { RateLimiterModule } from "../rate-limiter/rate-limiter.module";

import { InferenceService } from "./inference.service";

/**
 * Owns the OpenRouter chat model: four temperature tiers, retries with
 * backoff, structured output, embeddings, and token usage per call.
 */
@Module({
  controllers: [],
  exports: [InferenceService],
  imports: [LoggerModule, EmbeddingsModule, RateLimiterModule],
  providers: [InferenceService],
})
export class InferenceModule {}
