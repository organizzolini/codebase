import { Module } from "@nestjs/common";

import { Line, TypeOrmModule } from "@codebase/lexico-db";

import { PaginationModule } from "../../../pagination/pagination.module";

import { LinesService } from "./lines.service";

/** Provides the LinesService, which looks up, lists, and searches lines. */
@Module({
  controllers: [],
  exports: [LinesService],
  imports: [PaginationModule, TypeOrmModule.forFeature([Line])],
  providers: [LinesService],
})
export class LinesModule {}
