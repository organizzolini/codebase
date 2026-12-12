import { Module } from "@nestjs/common";

import { PagingService } from "./paging.service";

/**
 * Paging module: counts a list's top-level rows and cuts out the page a
 * query asks for.
 */
@Module({
  controllers: [],
  exports: [PagingService],
  imports: [],
  providers: [PagingService],
})
export class PagingModule {}
