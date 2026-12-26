import { Module } from "@nestjs/common";

import { NumbersPagingService } from "./numbers-paging.service";

/**
 * Numbers paging module: pages the numbers a query keeps, far pages too.
 */
@Module({
  controllers: [],
  exports: [NumbersPagingService],
  imports: [],
  providers: [NumbersPagingService],
})
export class NumbersPagingModule {}
