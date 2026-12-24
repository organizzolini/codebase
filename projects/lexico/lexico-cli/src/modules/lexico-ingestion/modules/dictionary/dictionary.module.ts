import { Module } from "@nestjs/common";

import { LexemesModule } from "../../../lexemes/lexemes.module";
import { FormsModule } from "../../../lexemes/modules/forms/forms.module";
import { PrincipalPartsModule } from "../../../lexemes/modules/principal-parts/principal-parts.module";
import { PronunciationModule } from "../../../lexemes/modules/pronunciation/pronunciation.module";
import { TranslationsModule } from "../../../lexemes/modules/translations/translations.module";
import { WordsModule } from "../../../lexemes/modules/words/words.module";
import { ManualModule } from "../../../manual/manual.module";
import { IngestionOptionsModule } from "../ingestion-options/ingestion-options.module";
import { LexemeFrequencyModule } from "../lexeme-frequency/lexeme-frequency.module";

import { DictionaryCommand } from "./dictionary.command";
import { WiktionaryPagesModule } from "./modules/wiktionary-pages/wiktionary-pages.module";

/**
 * Builds the dictionary from the stored Wiktionary pages.
 */
@Module({
  controllers: [],
  exports: [DictionaryCommand],
  imports: [
    IngestionOptionsModule,
    FormsModule,
    LexemeFrequencyModule,
    LexemesModule,
    ManualModule,
    PrincipalPartsModule,
    PronunciationModule,
    TranslationsModule,
    WiktionaryPagesModule,
    WordsModule,
  ],
  providers: [DictionaryCommand],
})
export class DictionaryModule {}
