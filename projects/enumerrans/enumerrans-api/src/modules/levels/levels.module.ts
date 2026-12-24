import { Module } from "@nestjs/common";

import { NumbersQueryModule } from "../numbers-query/numbers-query.module";

import { LevelsResolver } from "./levels.resolver";
import { LevelsService } from "./levels.service";

/**
 * Levels module: the grouped headings of a query, counted over the tags and
 * measured by metrics.
 */
@Module({
  controllers: [],
  exports: [LevelsService],
  imports: [NumbersQueryModule],
  providers: [LevelsResolver, LevelsService],
})
export class LevelsModule {}
