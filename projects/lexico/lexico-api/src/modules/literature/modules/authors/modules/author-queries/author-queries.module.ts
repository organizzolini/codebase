import { Module } from "@nestjs/common";

import { Author, TypeOrmModule } from "@codebase/lexico-db";

import { PaginationModule } from "../../../../../pagination/pagination.module";

import { AuthorQueriesService } from "./author-queries.service";

/** Provides author lookup and search queries. */
@Module({
  controllers: [],
  exports: [AuthorQueriesService],
  imports: [PaginationModule, TypeOrmModule.forFeature([Author])],
  providers: [AuthorQueriesService],
})
export class AuthorQueriesModule {}
