import { Module } from "@nestjs/common";

import { Author, TypeOrmModule } from "@codebase/lexico-db";

import { PaginationModule } from "../../../pagination/pagination.module";

import { AuthorsService } from "./authors.service";

/** Provides the AuthorsService, which looks up, lists, and searches authors. */
@Module({
  controllers: [],
  exports: [AuthorsService],
  imports: [PaginationModule, TypeOrmModule.forFeature([Author])],
  providers: [AuthorsService],
})
export class AuthorsModule {}
