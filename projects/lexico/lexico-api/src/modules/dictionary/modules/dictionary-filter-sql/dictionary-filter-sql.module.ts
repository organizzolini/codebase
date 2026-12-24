import { Module } from "@nestjs/common";

import { Lexeme, TypeOrmModule } from "@codebase/lexico-db";

import { CatalogModule } from "../catalog/catalog.module";
import { MeaningModule } from "../meaning/meaning.module";
import { MacronsModule } from "../search/modules/macrons/macrons.module";
import { SearchMatchingModule } from "../search/modules/search-matching/search-matching.module";

import { DictionaryFilterSqlService } from "./dictionary-filter-sql.service";

/**
 * Turns dictionary filters into SQL over the lemmas.
 */
@Module({
  controllers: [],
  exports: [DictionaryFilterSqlService],
  imports: [
    CatalogModule,
    MacronsModule,
    MeaningModule,
    SearchMatchingModule,
    TypeOrmModule.forFeature([Lexeme]),
  ],
  providers: [DictionaryFilterSqlService],
})
export class DictionaryFilterSqlModule {}
