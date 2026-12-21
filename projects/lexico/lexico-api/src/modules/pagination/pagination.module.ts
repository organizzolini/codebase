import { Module } from "@nestjs/common";

import { GraphqlServerModule } from "@codebase/interface";

import { PaginationService } from "./pagination.service";

/**
 * Pagination module owning the Relay cursor paging that literature and search share.
 */
@Module({
  controllers: [],
  exports: [PaginationService],
  imports: [GraphqlServerModule],
  providers: [PaginationService],
})
export class PaginationModule {}
