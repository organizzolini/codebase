import { Module } from "@nestjs/common";

import { Lexeme, TypeOrmModule } from "@codebase/lexico-db";

import { LexemesModule } from "../../../../../lexemes/lexemes.module";
import { CatalogModule } from "../../../catalog/catalog.module";

import { DictionarySelectionService } from "./dictionary-selection.service";

/**
 * Reads the parts a dictionary query selects.
 */
@Module({
  controllers: [],
  exports: [DictionarySelectionService],
  imports: [CatalogModule, LexemesModule, TypeOrmModule.forFeature([Lexeme])],
  providers: [DictionarySelectionService],
})
export class DictionarySelectionModule {}
