import { Module } from "@nestjs/common";

import { BucketsService } from "./buckets.service";

/**
 * Holds the catalog's bucket table and the functions that read a bucket's start.
 */
@Module({
  controllers: [],
  exports: [BucketsService],
  imports: [],
  providers: [BucketsService],
})
export class BucketsModule {}
