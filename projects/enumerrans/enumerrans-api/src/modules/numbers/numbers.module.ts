import { Module } from "@nestjs/common";

import { QueryPathsModule } from "@codebase/interface";
import { AnalyticalIngestModule } from "@codebase/persistence";

import { LevelsModule } from "../levels/levels.module";
import { NumbersQueryModule } from "../numbers-query/numbers-query.module";
import { RequestsModule } from "../requests/requests.module";

import { NumbersResolver } from "./numbers.resolver";
import { NumbersService } from "./numbers.service";

/**
 * Numbers module: a query's headings, or its numbers with their fields and tags.
 */
@Module({
  controllers: [],
  exports: [NumbersService],
  imports: [
    LevelsModule,
    NumbersQueryModule,
    QueryPathsModule,
    RequestsModule,
    AnalyticalIngestModule,
  ],
  providers: [NumbersResolver, NumbersService],
})
export class NumbersModule {}
