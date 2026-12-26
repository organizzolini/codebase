import { Module } from "@nestjs/common";

import { NumbersPagingModule } from "../numbers-paging/numbers-paging.module";

import { FractionModule } from "./modules/fraction/fraction.module";
import { NumbersMapService } from "./numbers-map.service";

/**
 * Numbers map module: the attribute map over the numbers.
 */
@Module({
  controllers: [],
  exports: [NumbersMapService],
  imports: [FractionModule, NumbersPagingModule],
  providers: [NumbersMapService],
})
export class NumbersMapModule {}
