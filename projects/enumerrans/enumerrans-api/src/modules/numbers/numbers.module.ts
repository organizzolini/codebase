import { Module } from "@nestjs/common";

import { BitmapQueryModule } from "@codebase/persistence";

import { NumbersResolver } from "./numbers.resolver";
import { NumbersService } from "./numbers.service";

/**
 * Numbers module: pages the numbers of an opened heading with their fields and tags.
 */
@Module({
  controllers: [],
  exports: [NumbersService],
  imports: [BitmapQueryModule],
  providers: [NumbersResolver, NumbersService],
})
export class NumbersModule {}
