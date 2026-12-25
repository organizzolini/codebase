import { Module } from "@nestjs/common";

import { Lexeme, TypeOrmModule } from "@codebase/lexico-db";

import { AttributesModule } from "../attributes/attributes.module";
import { MacronsModule } from "../macrons/macrons.module";
import { MeaningModule } from "../meaning/meaning.module";
import { SearchMatchingModule } from "../search-matching/search-matching.module";

import { DictionaryFilterSqlService } from "./dictionary-filter-sql.service";

/**
 * Turns dictionary filters into SQL over the lemmas.
 */
@Module({
  controllers: [],
  exports: [DictionaryFilterSqlService],
  imports: [
    AttributesModule,
    MacronsModule,
    MeaningModule,
    SearchMatchingModule,
    TypeOrmModule.forFeature([Lexeme]),
  ],
  providers: [DictionaryFilterSqlService],
})
export class DictionaryFilterSqlModule {}
