import { Module } from "@nestjs/common";

import { GraphqlServerModule } from "@codebase/interface";
import { TypeOrmModule, WordForm } from "@codebase/lexico-db";

import { LexemesModule } from "../../../lexemes/lexemes.module";

import { LexemeWordFormLoader } from "./lexeme-word-form.loader";
import { LexemeWordFormResolver } from "./lexeme-word-form.resolver";
import { LexemeWordFormsService } from "./lexeme-word-forms.service";

/** Provides lexeme word-form resolution, request batching, and mapping. */
@Module({
  controllers: [],
  exports: [LexemeWordFormsService],
  imports: [
    GraphqlServerModule,
    LexemesModule,
    TypeOrmModule.forFeature([WordForm]),
  ],
  providers: [
    LexemeWordFormLoader,
    LexemeWordFormResolver,
    LexemeWordFormsService,
  ],
})
export class LexemeWordFormsModule {}
