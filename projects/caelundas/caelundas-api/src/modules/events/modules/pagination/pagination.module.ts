import { Module } from "@nestjs/common";

import { PaginationService } from "./pagination.service";

/**
 * Pagination module: counts a list's top-level rows and cuts out the page a
 * query asks for.
 */
@Module({
  controllers: [],
  exports: [PaginationService],
  imports: [],
  providers: [PaginationService],
})
export class PaginationModule {}
