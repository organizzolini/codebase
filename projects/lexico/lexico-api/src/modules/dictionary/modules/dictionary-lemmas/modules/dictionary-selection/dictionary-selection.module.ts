import { Module } from "@nestjs/common";

import { Lexeme, TypeOrmModule } from "@codebase/lexico-db";

import { LexemesModule } from "../../../../../lexemes/lexemes.module";
import { AttributesModule } from "../../../attributes/attributes.module";
import { DictionaryErrorsModule } from "../../../dictionary-requests/modules/dictionary-errors/dictionary-errors.module";

import { DictionarySelectionService } from "./dictionary-selection.service";

/**
 * Reads the parts a dictionary query selects.
 */
@Module({
  controllers: [],
  exports: [DictionarySelectionService],
  imports: [
    AttributesModule,
    DictionaryErrorsModule,
    LexemesModule,
    TypeOrmModule.forFeature([Lexeme]),
  ],
  providers: [DictionarySelectionService],
})
export class DictionarySelectionModule {}
