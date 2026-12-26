import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { EmbeddingsModule } from "../embeddings/embeddings.module";
import { RateLimiterModule } from "../rate-limiter/rate-limiter.module";

import { InferenceService } from "./inference.service";
import { InferenceFailuresModule } from "./modules/inference-failures/inference-failures.module";

/**
 * Owns the OpenRouter chat model: four temperature tiers, retries with
 * backoff, structured output, embeddings, and token usage per call.
 */
@Module({
  controllers: [],
  exports: [InferenceService],
  imports: [
    LoggerModule,
    EmbeddingsModule,
    RateLimiterModule,
    InferenceFailuresModule,
  ],
  providers: [InferenceService],
})
export class InferenceModule {}
