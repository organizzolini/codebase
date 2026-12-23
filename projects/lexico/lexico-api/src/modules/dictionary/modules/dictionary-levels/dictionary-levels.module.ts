import { Module } from "@nestjs/common";

import { Lexeme, TypeOrmModule } from "@codebase/lexico-db";

import { DictionaryFilterSqlModule } from "../dictionary-filter-sql/dictionary-filter-sql.module";
import { DictionaryRequestsModule } from "../dictionary-requests/dictionary-requests.module";

import { DictionaryLevelsResolver } from "./dictionary-levels.resolver";
import { DictionaryLevelsService } from "./dictionary-levels.service";

/**
 * Groups the lemmas a dictionary query matches under headings.
 */
@Module({
  controllers: [],
  exports: [DictionaryLevelsService],
  imports: [
    DictionaryFilterSqlModule,
    DictionaryRequestsModule,
    TypeOrmModule.forFeature([Lexeme]),
  ],
  providers: [DictionaryLevelsResolver, DictionaryLevelsService],
})
export class DictionaryLevelsModule {}
