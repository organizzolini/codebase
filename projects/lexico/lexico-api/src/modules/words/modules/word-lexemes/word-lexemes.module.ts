import { Module } from "@nestjs/common";

import { GraphqlServerModule } from "@codebase/interface";
import { TypeOrmModule, WordLexeme } from "@codebase/lexico-db";

import { LexemesModule } from "../../../lexemes/lexemes.module";

import { WordLexemesService } from "./word-lexemes.service";

/** Provides the WordLexemesService, which finds and maps word-lexeme links. */
@Module({
  controllers: [],
  exports: [WordLexemesService],
  imports: [
    GraphqlServerModule,
    LexemesModule,
    TypeOrmModule.forFeature([WordLexeme]),
  ],
  providers: [WordLexemesService],
})
export class WordLexemesModule {}
