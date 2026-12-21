import { Module } from "@nestjs/common";

import { Line, TypeOrmModule } from "@codebase/lexico-db";

import { PaginationModule } from "../../../../../pagination/pagination.module";

import { LineQueriesService } from "./line-queries.service";

/** Provides line search queries. */
@Module({
  controllers: [],
  exports: [LineQueriesService],
  imports: [PaginationModule, TypeOrmModule.forFeature([Line])],
  providers: [LineQueriesService],
})
export class LineQueriesModule {}
