import { Module } from "@nestjs/common";

import { RateLimiterService } from "./rate-limiter.service";

/**
 * Provides the token bucket that keeps requests inside the free-model quota.
 */
@Module({
  controllers: [],
  exports: [RateLimiterService],
  imports: [],
  providers: [RateLimiterService],
})
export class RateLimiterModule {}
