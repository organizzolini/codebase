import { Module } from "@nestjs/common";

import { RateLimiterModule } from "../rate-limiter/rate-limiter.module";

import { EmbeddingsService } from "./embeddings.service";

/**
 * Calls OpenRouter's embeddings endpoint, one request at a time, inside the
 * free-model quota.
 */
@Module({
  controllers: [],
  exports: [EmbeddingsService],
  imports: [RateLimiterModule],
  providers: [EmbeddingsService],
})
export class EmbeddingsModule {}
