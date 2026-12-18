import { Module } from "@nestjs/common";

import { Line, TypeOrmModule } from "@codebase/lexico-db";

import { PaginationModule } from "../../../pagination/pagination.module";

import { LinesService } from "./lines.service";
import { LineQueriesModule } from "./modules/line-queries/line-queries.module";

/** Provides the LinesService, which looks up, lists, and searches lines. */
@Module({
  controllers: [],
  exports: [LineQueriesModule, LinesService],
  imports: [
    LineQueriesModule,
    PaginationModule,
    TypeOrmModule.forFeature([Line]),
  ],
  providers: [LinesService],
})
export class LinesModule {}
