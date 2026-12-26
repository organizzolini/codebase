import { Module } from "@nestjs/common";

import { RequestsModule } from "../../../requests/requests.module";

import { NumbersPagingService } from "./numbers-paging.service";

/**
 * Numbers paging module: pages the numbers a query keeps, far pages too.
 */
@Module({
  controllers: [],
  exports: [NumbersPagingService],
  imports: [RequestsModule],
  providers: [NumbersPagingService],
})
export class NumbersPagingModule {}
