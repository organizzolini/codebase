import { Module } from "@nestjs/common";

import { RetryDelayService } from "./retry-delay.service";

/** Owns the wait between a grammar's attempts. */
@Module({
  controllers: [],
  exports: [RetryDelayService],
  imports: [],
  providers: [RetryDelayService],
})
export class RetryDelayModule {}
