import { Module } from "@nestjs/common";

import { GraphqlServerModule } from "@codebase/interface";

import { LexemeWordFormsModule } from "./modules/lexeme-word-forms/lexeme-word-forms.module";
import { WordFormResolver } from "./modules/word-forms/word-form.resolver";
import { WordFormsModule } from "./modules/word-forms/word-forms.module";
import { WordLexemeResolver } from "./modules/word-lexemes/word-lexeme.resolver";
import { WordLexemesModule } from "./modules/word-lexemes/word-lexemes.module";
import { WordLinkLoader } from "./modules/word-lexemes/word-link.loader";
import { WordLookupsModule } from "./modules/word-lookups/word-lookups.module";
import { WordsResolver } from "./words.resolver";
import { WordsService } from "./words.service";

/**
 * Module exposing surface-word lookups and morphologically-linked dictionary data.
 */
@Module({
  controllers: [],
  exports: [WordsService],
  imports: [
    GraphqlServerModule,
    LexemeWordFormsModule,
    WordFormsModule,
    WordLexemesModule,
    WordLookupsModule,
  ],
  providers: [
    WordFormResolver,
    WordLexemeResolver,
    WordLinkLoader,
    WordsResolver,
    WordsService,
  ],
})
export class WordsModule {}
