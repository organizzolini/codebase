import { Module } from "@nestjs/common";

import { NumbersQueryModule } from "../numbers-query/numbers-query.module";

import { NumbersResolver } from "./numbers.resolver";
import { NumbersService } from "./numbers.service";

/**
 * Numbers module: pages the numbers of an opened heading with their fields and tags.
 */
@Module({
  controllers: [],
  exports: [NumbersService],
  imports: [NumbersQueryModule],
  providers: [NumbersResolver, NumbersService],
})
export class NumbersModule {}
