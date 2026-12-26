import { Module } from "@nestjs/common";

import { BucketsModule } from "@codebase/enumerrans-core";

import { RequestsModule } from "../../../requests/requests.module";
import { NumbersPagingModule } from "../numbers-paging/numbers-paging.module";

import { FractionModule } from "./modules/fraction/fraction.module";
import { NumbersMapService } from "./numbers-map.service";

/**
 * Numbers map module: the attribute map over the numbers.
 */
@Module({
  controllers: [],
  exports: [NumbersMapService],
  imports: [FractionModule, NumbersPagingModule, BucketsModule, RequestsModule],
  providers: [NumbersMapService],
})
export class NumbersMapModule {}
