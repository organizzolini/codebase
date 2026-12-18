import { Module } from "@nestjs/common";

import { Author, TypeOrmModule } from "@codebase/lexico-db";

import { PaginationModule } from "../../../pagination/pagination.module";

import { AuthorsService } from "./authors.service";
import { AuthorQueriesModule } from "./modules/author-queries/author-queries.module";

/** Provides the AuthorsService, which looks up, lists, and searches authors. */
@Module({
  controllers: [],
  exports: [AuthorQueriesModule, AuthorsService],
  imports: [
    AuthorQueriesModule,
    PaginationModule,
    TypeOrmModule.forFeature([Author]),
  ],
  providers: [AuthorsService],
})
export class AuthorsModule {}
