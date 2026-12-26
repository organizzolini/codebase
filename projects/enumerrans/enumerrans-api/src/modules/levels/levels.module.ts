import { Module } from "@nestjs/common";

import { BucketsModule } from "@codebase/enumerrans-core";

import { NumbersQueryModule } from "../numbers-query/numbers-query.module";
import { RequestsModule } from "../requests/requests.module";

import { LevelsService } from "./levels.service";

/**
 * Levels module: the grouped headings of a query, counted over the tags and
 * measured by metrics.
 */
@Module({
  controllers: [],
  exports: [LevelsService],
  imports: [NumbersQueryModule, BucketsModule, RequestsModule],
  providers: [LevelsService],
})
export class LevelsModule {}
