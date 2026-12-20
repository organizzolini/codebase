import { Module } from "@nestjs/common";

import { GraphqlServerModule } from "@codebase/interface";

import { PaginationModule } from "../../../../../pagination/pagination.module";

import { LiteratureRelationsPagingService } from "./literature-relations-paging.service";

/** Provides partitioned relation paging and batched connection loaders. */
@Module({
  controllers: [],
  exports: [LiteratureRelationsPagingService],
  imports: [GraphqlServerModule, PaginationModule],
  providers: [LiteratureRelationsPagingService],
})
export class LiteratureRelationsPagingModule {}
