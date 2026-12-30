import { Module } from "@nestjs/common";

import { DictionaryService } from "./dictionary.service";
import { AttributesModule } from "./modules/attributes/attributes.module";
import { DictionaryFacetsModule } from "./modules/dictionary-facets/dictionary-facets.module";
import { DictionaryLemmasModule } from "./modules/dictionary-lemmas/dictionary-lemmas.module";

/**
 * Dictionary module: looking up and listing the lemmas.
 */
@Module({
  controllers: [],
  exports: [DictionaryService],
  imports: [AttributesModule, DictionaryLemmasModule, DictionaryFacetsModule],
  providers: [DictionaryService],
})
export class DictionaryModule {}
