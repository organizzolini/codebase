import { Module } from "@nestjs/common";

import { LanguagesModule } from "../languages/languages.module";

import { DiscoveryModule } from "./modules/discovery/discovery.module";
import { FoldingModule } from "./modules/folding/folding.module";
import { WordsModule } from "./modules/words/words.module";
import { VocabularyService } from "./vocabulary.service";

/**
 * Provides the vocabulary pipeline, wired to discovery, the language
 * tokenizers, word splitting, folding, and exclusion.
 */
@Module({
  controllers: [],
  exports: [VocabularyService],
  imports: [DiscoveryModule, FoldingModule, LanguagesModule, WordsModule],
  providers: [VocabularyService],
})
export class VocabularyModule {}
