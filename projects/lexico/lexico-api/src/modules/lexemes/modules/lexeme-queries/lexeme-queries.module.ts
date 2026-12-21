import { Module } from "@nestjs/common";

import { Lexeme, TypeOrmModule } from "@codebase/lexico-db";

import { LexemeQueriesService } from "./lexeme-queries.service";

/** Provides repository lookup queries for dictionary lexemes. */
@Module({
  controllers: [],
  exports: [LexemeQueriesService],
  imports: [TypeOrmModule.forFeature([Lexeme])],
  providers: [LexemeQueriesService],
})
export class LexemeQueriesModule {}
