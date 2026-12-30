import { Module } from "@nestjs/common";

import { Lexeme, TypeOrmModule } from "@codebase/lexico-db";

import { LexemesModule } from "../../../../../lexemes/lexemes.module";
import { QueryErrorsModule } from "../../../../../queries/modules/query-errors/query-errors.module";
import { AttributesModule } from "../../../attributes/attributes.module";

import { DictionarySelectionService } from "./dictionary-selection.service";

/**
 * Reads the parts a dictionary query selects.
 */
@Module({
  controllers: [],
  exports: [DictionarySelectionService],
  imports: [
    AttributesModule,
    QueryErrorsModule,
    LexemesModule,
    TypeOrmModule.forFeature([Lexeme]),
  ],
  providers: [DictionarySelectionService],
})
export class DictionarySelectionModule {}
