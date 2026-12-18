import { Module } from "@nestjs/common";

import { Token, TypeOrmModule } from "@codebase/lexico-db";

import { PaginationModule } from "../../../../../pagination/pagination.module";

import { TokenQueriesService } from "./token-queries.service";

/** Provides paginated token queries for lines. */
@Module({
  controllers: [],
  exports: [TokenQueriesService],
  imports: [PaginationModule, TypeOrmModule.forFeature([Token])],
  providers: [TokenQueriesService],
})
export class TokenQueriesModule {}
