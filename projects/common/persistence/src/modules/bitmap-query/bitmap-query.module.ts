import { Module } from "@nestjs/common";

import { BitmapQueryService } from "./bitmap-query.service";

/**
 * Provides the `BitmapQueryService` on the application's data source.
 */
@Module({
  controllers: [],
  exports: [BitmapQueryService],
  imports: [],
  providers: [BitmapQueryService],
})
export class BitmapQueryModule {}
