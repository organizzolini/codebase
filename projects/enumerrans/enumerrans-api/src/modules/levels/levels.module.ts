import { Module } from "@nestjs/common";

import { BitmapQueryModule } from "@codebase/persistence";

import { LevelsResolver } from "./levels.resolver";
import { LevelsService } from "./levels.service";

/**
 * Levels module: the grouped headings of a query, counted from the roaring
 * bitmaps and measured by metrics.
 */
@Module({
  controllers: [],
  exports: [LevelsService],
  imports: [BitmapQueryModule],
  providers: [LevelsResolver, LevelsService],
})
export class LevelsModule {}
