import { Module } from "@nestjs/common";

import { TypeOrmModule, Word, WordForm, WordLexeme } from "@codebase/lexico-db";

import { WordLookupsService } from "./word-lookups.service";

/** Provides repository lookup queries for surface words and their junction rows. */
@Module({
  controllers: [],
  exports: [WordLookupsService],
  imports: [TypeOrmModule.forFeature([Word, WordForm, WordLexeme])],
  providers: [WordLookupsService],
})
export class WordLookupsModule {}
