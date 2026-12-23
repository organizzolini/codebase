import { Module } from "@nestjs/common";

import { DictionaryService } from "./dictionary.service";
import { CatalogModule } from "./modules/catalog/catalog.module";
import { DictionaryLemmasModule } from "./modules/dictionary-lemmas/dictionary-lemmas.module";
import { DictionaryLevelsModule } from "./modules/dictionary-levels/dictionary-levels.module";
import { SearchModule } from "./modules/search/search.module";

/**
 * Dictionary module: looking up and listing the lemmas.
 */
@Module({
  controllers: [],
  exports: [DictionaryService],
  imports: [
    CatalogModule,
    DictionaryLemmasModule,
    DictionaryLevelsModule,
    SearchModule,
  ],
  providers: [DictionaryService],
})
export class DictionaryModule {}
