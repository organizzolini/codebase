import { Module } from "@nestjs/common";

import { TypeOrmModule, Word } from "@codebase/lexico-db";

import { WordLookupsService } from "./word-lookups.service";

/** Provides repository lookup queries for surface words. */
@Module({
  controllers: [],
  exports: [WordLookupsService],
  imports: [TypeOrmModule.forFeature([Word])],
  providers: [WordLookupsService],
})
export class WordLookupsModule {}
