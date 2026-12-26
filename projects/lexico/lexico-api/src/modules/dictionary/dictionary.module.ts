import { Module } from "@nestjs/common";

import { DictionaryService } from "./dictionary.service";
import { AttributesModule } from "./modules/attributes/attributes.module";
import { DictionaryLemmasModule } from "./modules/dictionary-lemmas/dictionary-lemmas.module";
import { DictionaryLevelsModule } from "./modules/dictionary-levels/dictionary-levels.module";

/**
 * Dictionary module: looking up and listing the lemmas.
 */
@Module({
  controllers: [],
  exports: [DictionaryService],
  imports: [AttributesModule, DictionaryLemmasModule, DictionaryLevelsModule],
  providers: [DictionaryService],
})
export class DictionaryModule {}
