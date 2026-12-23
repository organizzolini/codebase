import { Module } from "@nestjs/common";

import { DictionaryService } from "./dictionary.service";
import { CatalogModule } from "./modules/catalog/catalog.module";
import { SearchModule } from "./modules/search/search.module";

/**
 * Dictionary module: looking up and listing the lemmas.
 */
@Module({
  controllers: [],
  exports: [DictionaryService],
  imports: [CatalogModule, SearchModule],
  providers: [DictionaryService],
})
export class DictionaryModule {}
