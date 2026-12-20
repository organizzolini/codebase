import { Module } from "@nestjs/common";

import { Text, TypeOrmModule } from "@codebase/lexico-db";

import { PaginationModule } from "../../../../../pagination/pagination.module";

import { TextQueriesService } from "./text-queries.service";

/** Provides text lookup and search queries. */
@Module({
  controllers: [],
  exports: [TextQueriesService],
  imports: [PaginationModule, TypeOrmModule.forFeature([Text])],
  providers: [TextQueriesService],
})
export class TextQueriesModule {}
