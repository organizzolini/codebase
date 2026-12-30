import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { Lexeme } from "@codebase/lexico-db";

import { FormsBuilderModule } from "../lexemes/modules/forms/modules/forms-builder/forms-builder.module";
import { FormsTransientWordsModule } from "../lexemes/modules/forms/modules/forms-transient-words/forms-transient-words.module";
import { WordsModule } from "../lexemes/modules/words/words.module";
import { NumeralsModule } from "../numerals/numerals.module";

import { ManualService } from "./manual.service";

/**
 * Handles ingesting manually-curated dictionary lexemes (hic, ille, omnis, Roman numerals).
 */
@Module({
  controllers: [],
  exports: [ManualService],
  imports: [
    TypeOrmModule.forFeature([Lexeme]),
    FormsBuilderModule,
    FormsTransientWordsModule,
    WordsModule,
    NumeralsModule,
  ],
  providers: [ManualService],
})
export class ManualModule {}
