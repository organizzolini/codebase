import { Module } from "@nestjs/common";

import { LevelsModule } from "../levels/levels.module";
import { NumbersQueryModule } from "../numbers-query/numbers-query.module";

import { NumbersResolver } from "./numbers.resolver";
import { NumbersService } from "./numbers.service";

/**
 * Numbers module: a query's headings, or its numbers with their fields and tags.
 */
@Module({
  controllers: [],
  exports: [NumbersService],
  imports: [LevelsModule, NumbersQueryModule],
  providers: [NumbersResolver, NumbersService],
})
export class NumbersModule {}
